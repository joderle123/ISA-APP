// Annexe Junglinster – Basketball 5 gegen 5 auf dem ganzen Feld in der Hall des sports (Auftrag 10.12.2026:
// „mit der ganzen Mannschaft spielen … viel, viel mehr verbessert, Qualität und Spielgefühl … ich kann mich in die Ecke
// stellen und einen Dreier schmeißen – viel zu einfach“). Vorbild: aktuelle Basketballspiele auf Konsole und PC.
//
// Was das Spiel ausmacht:
// • Ganzes Feld, zwei Körbe, vier Viertel mit Spieluhr, 24-Sekunden-Uhr (nach Ringberührung 14), Fouls und Freiwürfe.
// • Wurfmodell (wurfmodell.js): Abstand, Deckung, Bewegung, Ausdauer, Können und Timing. Die grüne Zone zeigt dein echtes
//   Fenster und schrumpft, wenn dich jemand bedrängt. Nach jedem Wurf: Wurfart · Deckung · Timing.
// • Steuerung wie in den großen Spielen: Im Angriff steuerst du immer die Person mit dem Ball (beim Pass wechselt sie mit),
//   in der Abwehr die Person am nächsten am Ball („Wechseln“ springt um).
// • Spielzüge: „Block“ ruft eine Mitspielerin/einen Mitspieler zum Block stellen (Pick-and-Roll: dein Verteidiger bleibt
//   hängen, der Blocksteller rollt zum Korb). „Move“ = Crossover / Spin: lässt den Verteidiger stolpern, kostet Ausdauer.
// • KI: Mann-gegen-Mann mit Aushelfen, Closeouts auf Schützen, Ausboxen beim Rebound, Fastbreak nach Ballgewinn.
// • Ausdauer: Sprinten und Moves kosten Kraft, müde wirfst du schlechter. In Pausen erholen sich alle.
// Tasten: WASD laufen · Leertaste/E halten = Wurf (am Korb tippen = Korbleger/Dunk) · Q Pass · R Move · F Block stellen ·
// Shift Sprint. Abwehr: Leertaste Block/Hände hoch · Q Klauen · R Wechseln.
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { createPartikel } from './rennfx.js';
import { WURF_ZEIT, WURF_MITTE, deckung, deckungName, wurfFenster, timing, timingName, trefferChance, wurfWert, kiNote } from './wurfmodell.js';

const G = 9.81, BODEN = 0.1, BALL_R = 0.12, RING_Y = 3.05, MZ = -18;
const FELD = { x0: 35.2, x1: 56.8, z0: -27, z1: -9 };
// Körbe: 0 = Osten (Annexe greift hier an), 1 = Westen. s = Richtung von der Grundlinie ins Feld
const KOERBE = [
  { x: 55.845, z: MZ, s: -1, base: 56.8, brett: 56.175, netz: 3 },
  { x: 36.155, z: MZ, s: 1, base: 35.2, brett: 35.825, netz: 2 },
];
const ECKE_DZ = 6.6, DREI_R = 6.75, FREIWURF_U = 5.8;
// Plätze im Angriff (u = Abstand von der Grundlinie, w = seitlich): Aufbau, Flügel, Ecken, Brett/„Dunker“, Ellbogen
const PLAETZE = [[8.0, 0], [5.8, -5.0], [5.8, 5.0], [0.9, -6.9], [0.9, 6.9], [1.5, 3.0], [4.6, -2.4], [4.6, 2.4], [7.0, -3.3], [7.0, 3.3], [1.5, -3.0]];
const GRUND = [0, 1, 2, 3, 5];   // Startplätze: Aufbau, zwei Flügel, eine Ecke, Brett
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const welt = (k, u, w) => ({ x: k.base + k.s * u, z: MZ + w });
const lokalU = (k, p) => (p.x - k.base) * k.s;
const korbAbst = (k, p) => Math.hypot(p.x - k.x, p.z - k.z);
const istDreier = (k, p) => { const u = lokalU(k, p), dz = Math.abs(p.z - MZ); if (dz >= ECKE_DZ && u < 2.4) return true; return korbAbst(k, p) >= DREI_R; };
const imFeld = (p, r = 0) => p.x > FELD.x0 - r && p.x < FELD.x1 + r && p.z > FELD.z0 - r && p.z < FELD.z1 + r;
const uhrText = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function ballTextur() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#f39a4a'); g.addColorStop(1, '#d9662a'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = '#3a1d0c'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(0, 64); x.lineTo(256, 64); x.moveTo(64, 0); x.lineTo(64, 128); x.moveTo(192, 0); x.lineTo(192, 128); x.stroke();
  x.beginPath(); x.ellipse(128, 64, 40, 70, 0, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createBasket5({ scene, camera, steuerung, input, root, audio, holeFigur, netz = () => {}, vib = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('b5_dribbel', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 110, t, 0.002, 0.06, 0.1, bus); h.burst(t, 0.035, 'lowpass', 700, 1, 0.06, bus); });
    audio.register('b5_netz', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.4, 'highpass', 2600, 0.7, 0.08, bus); });
    audio.register('b5_ring', (ctx, bus) => { const t = ctx.currentTime; h.tone('triangle', 500, t, 0.001, 0.28, 0.08, bus); h.tone('sine', 1010, t, 0.001, 0.14, 0.035, bus); });
    audio.register('b5_brett', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.09, 'bandpass', 380, 1.4, 0.12, bus); });
    audio.register('b5_pass', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.05, 'bandpass', 950, 1.2, 0.06, bus); });
    audio.register('b5_pfiff', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 2600, t, 0.005, 0.4, 0.05, bus); h.tone('sine', 2760, t + 0.05, 0.005, 0.3, 0.04, bus); });
    audio.register('b5_quietsch', (ctx, bus) => { const t = ctx.currentTime; h.tone('sawtooth', 1700, t, 0.002, 0.08, 0.018, bus); h.tone('sine', 2300, t + 0.02, 0.002, 0.06, 0.02, bus); });
    audio.register('b5_jubel', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 1.1, 'bandpass', 1200, 0.5, 0.05, bus); });
    audio.register('b5_horn', (ctx, bus) => { const t = ctx.currentTime; h.tone('sawtooth', 220, t, 0.01, 0.9, 0.06, bus); h.tone('sawtooth', 277, t, 0.01, 0.9, 0.04, bus); });
  }
  const ton = (n) => { try { audio && audio.play(n); } catch (e) { /* kein Ton */ } };

  // ---------- Dinge in der Welt (nur während des Spiels) ----------
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 22, 16), new THREE.MeshLambertMaterial({ map: ballTextur() }));
  ballMesh.castShadow = true;
  const ballSchatten = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false }));
  ballSchatten.rotation.x = -Math.PI / 2;
  const markeMat = (farbe, o = 0.85) => new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: o, depthWrite: false });
  const marke = (farbe, r0 = 0.4, r1 = 0.5) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 30), markeMat(farbe)); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };
  const steuerMarke = marke('#ffd166', 0.5, 0.66);
  const passPfeil = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.32, 12), markeMat('#7CFC9A', 0.95)); passPfeil.rotation.x = Math.PI;
  const blockMarke = marke('#b06bff', 0.25, 0.38);

  let lauf = null;
  // team: [{ id, name, koennen }] (4 Leute zu dir), gegner: [{ id, name, koennen }] (5), viertel: Sekunden je Viertel
  function spiel({ team = [], gegner = [], ichName = 'Du', viertel = 150, viertelAnzahl = 4, staerke = 1, leicht = false, auto = false, teamName = 'Annexe', gegnerName = 'Gäste' } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (fertig) => {
      // ---------- Figuren ----------
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      const neu = (fig, teamNr, name, opt = {}) => ({ fig, team: teamNr, name, ich: !!opt.ich, k: opt.k || 1, nr: opt.nr || 0,
        p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, y: 0, vy: 0, ausdauer: 1, stun: 0, haende: false, mann: null, platz: 0,
        cut: 0, cutT: 2 + Math.random() * 4, halt: 0, marke: null, anim: '', block: 0, rollt: 0, gefangen: 0, closeout: 0, sprung: null,
        st: { pkt: 0, reb: 0, ass: 0, stl: 0, blk: 0, wuerfe: 0, treffer: 0, dreier: 0 } });
      const S = [];
      const ich = neu(steuerung.figur, 0, ichName, { ich: true, k: 1, nr: 7 });
      S.push(ich);
      for (const [i, t] of team.slice(0, 4).entries()) S.push(neu(await holeFigur(t, 0, i), 0, t.name, { k: (t.koennen || 1) * (leicht ? 0.95 : 1), nr: [4, 11, 23, 9][i] }));
      for (const [i, t] of gegner.slice(0, 5).entries()) S.push(neu(await holeFigur(t, 1, i), 1, t.name, { k: (t.koennen || 1) * staerke * (leicht ? 0.78 : 1), nr: [3, 8, 12, 15, 21][i] }));
      for (const x of S) {
        if (!x.ich && x.fig) { scene.add(x.fig.group); x.fig.group.visible = true; }
        x.marke = x.team === 0 ? marke('#4fa3ff', 0.36, 0.44) : marke('#ff6b6b', 0.36, 0.44);
        scene.add(x.marke);
      }
      // Hallenkram (Hütchen, lose Bälle, Volleyballnetz) aus dem Weg
      const versteckt = [];
      scene.traverse((o) => { if ((o.name === 'volleynetz' || o.name === 'hallenkram') && o.visible) { o.visible = false; versteckt.push(o); } });
      scene.add(ballMesh, ballSchatten, steuerMarke, passPfeil, blockMarke);
      steuerung.frei = false; steuerung.kameraAus = true; steuerung.fremd = true;
      const team0 = S.filter((x) => x.team === 0), team1 = S.filter((x) => x.team === 1);
      const mitspieler = (x) => S.filter((y) => y.team === x.team && y !== x), gegnerVon = (x) => S.filter((y) => y.team !== x.team);
      const teamVon = (t) => (t === 0 ? team0 : team1);
      const zielKorb = (t) => KOERBE[t], eigenKorb = (t) => KOERBE[1 - t];

      // ---------- Spielstand ----------
      const stand = [0, 0], teamFouls = [0, 0];
      let angriff = 0, zustand = 'start', uhr = 24, spieluhr = viertel, vNr = 1, zeit = 0, msgT = 0, infoT = 0, ende = false, sprint = false;
      let ctrl = ich;                         // die Person, die du gerade steuerst
      const ball = { zustand: 'gehalten', halter: null, letzter: null, p: new THREE.Vector3(46, 1, MZ), v: new THREE.Vector3(), flug: null, dribT: 0, ringT: 0 };
      let letzterPass = null, passZeit = -9, fastbreak = 0, freiwurf = null, einwurfT = 0;
      const dbg = {}, zaehl = (k) => { dbg[k] = (dbg[k] || 0) + 1; };

      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb b5';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>' + teamName + '</b><span data-t="wir">0</span></div>' +
        '<div class="sb-mitte b5-uhr"><small data-t="viertel">Viertel 1</small><i data-t="spieluhr">' + uhrText(viertel) + '</i><em data-t="uhr">24</em></div>' +
        '<div class="sb-t die"><span data-t="die">0</span><b>' + gegnerName + '</b></div></div>' +
        '<div class="b5-wer" data-t="wer"></div>' +
        '<div class="sb-msg" data-t="msg"></div><div class="b5-info" data-t="info"></div>' +
        '<div class="sb-meter b5-meter" data-t="meter" hidden><i class="gruen" data-t="gruen"></i><i class="perfekt" data-t="perfekt"></i><i class="fill" data-t="fill"></i></div>' +
        '<div class="b5-kraft"><i data-t="kraft"></i><b>Kraft</b></div>' +
        '<div class="sb-tipp"><span class="pc" data-t="tipp-pc"></span><span class="touch" data-t="tipp-touch"></span></div>' +
        '<div class="sb-knoepfe b5-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-k="wurf">Wurf</button><button type="button" class="sb-k hud-interactive" data-k="pass">Pass</button>' +
        '<button type="button" class="sb-k hud-interactive b5-move" data-k="move">Move</button><button type="button" class="sb-k hud-interactive b5-screen" data-k="screen">Block stellen</button>' +
        '<button type="button" class="sb-k hud-interactive b5-sprint" data-k="sprint">Sprint</button></div>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>' +
        '<div class="b5-ende" data-t="ende" hidden></div>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]'), K = (n) => hud.querySelector('[data-k="' + n + '"]');
      // Effekte: Partikel (Konfetti, Feuerball), Zeitlupe beim eigenen Dunk, HEISS nach drei eigenen Körben in Folge
      const fx = createPartikel(scene, 500), leinwand = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      let zeitF = 1, zeitT = 0, heissT = 0, serie = 0, schuettel = 0;
      const KONFETTI = ['#ff4d6d', '#ffd166', '#69db7c', '#4dabf7', '#b197fc', '#ffffff'];
      const konfetti = (k, n = 60) => { for (let i = 0; i < n; i++) { const w = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3.5; fx.emit(k.x, RING_Y + 0.05, k.z, Math.cos(w) * v, 2 + Math.random() * 4, Math.sin(w) * v, KONFETTI[i % 6], 1.2 + Math.random() * 0.8, 0.07, 3.5); } };
      const msg = (t, farbe = '#fff', sek = 1.5) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const info = (t, sek = 2.2) => { const m = $('info'); m.textContent = t; m.classList.add('an'); infoT = sek; };
      const tafel = () => { $('wir').textContent = stand[0]; $('die').textContent = stand[1]; };
      let knopfModus = '';
      const knoepfe = () => {
        const off = angriff === 0, mitBall = ball.halter === ctrl, modus = off ? (mitBall ? 'ball' : 'frei') : 'abwehr';
        if (modus === knopfModus) return; knopfModus = modus;
        K('wurf').textContent = modus === 'abwehr' ? 'Block' : modus === 'ball' ? 'Wurf' : 'Springen';
        K('pass').textContent = modus === 'abwehr' ? 'Klauen' : modus === 'ball' ? 'Pass' : 'Hier!';
        K('move').textContent = modus === 'abwehr' ? 'Wechseln' : 'Move';
        K('screen').hidden = modus !== 'ball';
        $('tipp-pc').innerHTML = modus === 'abwehr' ? '<kbd>WASD</kbd> laufen · <kbd>Leertaste</kbd> Block/Hände hoch · <kbd>Q</kbd> klauen · <kbd>R</kbd> wechseln · <kbd>Shift</kbd> Sprint'
          : modus === 'ball' ? '<kbd>Leertaste</kbd> halten = Wurf, im Grünen loslassen · am Korb tippen = Korbleger · <kbd>Q</kbd> Pass · <kbd>R</kbd> Move · <kbd>F</kbd> Block stellen'
            : '<kbd>WASD</kbd> freilaufen · <kbd>Q</kbd> „Hier!“ · <kbd>Shift</kbd> Sprint';
        $('tipp-touch').textContent = modus === 'abwehr' ? 'Links laufen · Block · Klauen · Wechseln' : modus === 'ball' ? 'Wurf halten, im Grünen loslassen · Pass · Move · Block stellen' : 'Freilaufen · „Hier!“';
      };

      // ---------- Hilfen ----------
      const naechsterGegner = (x) => { let b = null, bd = 1e9; for (const y of gegnerVon(x)) { const d = dist(y.p, x.p); if (d < bd) { bd = d; b = y; } } return { y: b, d: bd }; };
      const frei = (x) => naechsterGegner(x).d;
      const deck = (x) => deckung(x, gegnerVon(x), zielKorb(x.team));
      const springen = (x, hoch = 0.55) => { if (x.y > 0.02 || x.vy > 0) return; x.vy = Math.sqrt(2 * G * hoch); };
      const halten = (x) => {
        const wechsel = ball.halter && ball.halter.team !== x.team;
        ball.zustand = 'gehalten'; ball.halter = x; ball.letzter = x; ball.flug = null; x.halt = 0;
        if (x.team === 0 && !auto) setCtrl(x);
        if (wechsel) uhr = 24;
      };
      const setCtrl = (x) => { if (x && x.team === 0) { ctrl = x; knopfModus = ''; } };
      const ballFrei = (p, v) => { ball.zustand = 'frei'; ball.halter = null; ball.flug = null; ball.p.copy(p); ball.v.copy(v); };
      const offenerWurfWert = (x) => { const k = zielKorb(x.team); return wurfWert({ d: korbAbst(k, x.p), dreier: istDreier(k, x.p), deck: deck(x), ausdauer: x.ausdauer, koennen: x.k }); };

      // ---------- Eingabe ----------
      let wurfHalt = null;   // { t0, w, perfektW, deckung } solange Wurf gehalten
      const wurfRunter = () => {
        if (zustand === 'freiwurf' && freiwurf && freiwurf.schuetze === ctrl && freiwurf.bereit && !wurfHalt) { wurfHalt = { t0: zeit, w: freiwurf.w, frei: true }; zeigeMeter(); return; }
        if (zustand !== 'spiel') return;
        if (angriff === 1) { ctrl.haende = true; springen(ctrl, 0.62); blockVersuch(ctrl); return; }
        if (ball.halter !== ctrl) { springen(ctrl, 0.5); return; }
        const k = zielKorb(0), d = korbAbst(k, ctrl.p);
        if (d < 2.3) { korbleger(ctrl); return; }
        if (!wurfHalt) {
          const t = Math.hypot(ctrl.v.x, ctrl.v.z), dc = deck(ctrl);
          const f = wurfFenster({ d, dreier: istDreier(k, ctrl.p), deck: dc, tempo: t, ausdauer: ctrl.ausdauer, koennen: ctrl.k, leicht });
          wurfHalt = { t0: zeit, w: f.w, deckung: dc, tempo: t, art: f.art }; zeigeMeter();
        }
      };
      const zeigeMeter = () => {
        const w = wurfHalt.w; $('meter').hidden = false;
        $('gruen').style.bottom = ((WURF_MITTE - w) * 100) + '%'; $('gruen').style.height = (w * 2 * 100) + '%';
        $('perfekt').style.bottom = ((WURF_MITTE - w * 0.4) * 100) + '%'; $('perfekt').style.height = (w * 0.8 * 100) + '%';
      };
      const wurfHoch = () => { if (wurfHalt) loslassen(); if (angriff === 1) ctrl.haende = false; };
      const passDruck = () => {
        if (zustand !== 'spiel') return;
        if (angriff === 1) { klauVersuch(ctrl); return; }
        if (ball.halter === ctrl) { const z = passZiel(ctrl); if (z) passen(ctrl, z); return; }
        if (ball.halter && ball.halter.team === 0) { ctrl.ruf = 1.4; msg('Hier!', '#cfe8ff', 0.6); }
      };
      const moveDruck = () => {
        if (zustand !== 'spiel') return;
        if (angriff === 1) { wechseln(); return; }
        if (ball.halter === ctrl) dribbelMove(ctrl);
      };
      const screenDruck = () => { if (zustand === 'spiel' && angriff === 0 && ball.halter === ctrl) blockRufen(ctrl); };
      const tasten = (e) => {
        if (zustand === 'ende') { if (['Escape', 'Enter', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); beenden(false); } return; }
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(true); return; }
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) wurfRunter(); return; }
        if (e.code === 'KeyQ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) passDruck(); return; }
        if (e.code === 'KeyR') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) moveDruck(); return; }
        if (e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) screenDruck(); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { sprint = true; e.stopPropagation(); return; }
        if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyT', 'KeyX', 'KeyH'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const tastenHoch = (e) => {
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); wurfHoch(); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { sprint = false; e.stopPropagation(); }
      };
      document.addEventListener('keydown', tasten, true); document.addEventListener('keyup', tastenHoch, true);
      const knopf = (k, runter, hoch) => { const b = K(k); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); runter(); }); if (hoch) { b.addEventListener('pointerup', (e) => { e.stopPropagation(); hoch(); }); b.addEventListener('pointercancel', () => hoch()); b.addEventListener('pointerleave', () => hoch()); } };
      knopf('wurf', wurfRunter, wurfHoch); knopf('pass', passDruck); knopf('move', moveDruck); knopf('screen', screenDruck);
      knopf('sprint', () => { sprint = true; K('sprint').classList.add('an'); }, () => { sprint = false; K('sprint').classList.remove('an'); });
      K('weg').onclick = () => beenden(true);

      // Passziel: in Laufrichtung (Joystick), sonst die beste Wurfposition
      const passZiel = (von) => {
        const m = mitspieler(von); if (!m.length) return null;
        const st = input.state, rich = von === ctrl ? richtungAusEingabe(st.move.x, st.move.y) : null;
        if (rich) {
          let best = null, bw = -2; for (const y of m) { const dx = y.p.x - von.p.x, dz = y.p.z - von.p.z, l = Math.hypot(dx, dz) || 1, w = (dx * rich.x + dz * rich.z) / l - l * 0.012; if (w > bw) { bw = w; best = y; } }
          if (bw > 0.35) return best;
        }
        return m.slice().sort((a, b) => offenerWurfWert(b) + frei(b) * 0.12 - (offenerWurfWert(a) + frei(a) * 0.12))[0];
      };
      const wechseln = () => {
        // zur Person, die am nächsten am Ball ist (wenn das schon ich bin: zur zweitnächsten)
        const liste = team0.slice().sort((a, b) => dist(a.p, ball.p) - dist(b.p, ball.p));
        setCtrl(liste[0] === ctrl ? liste[1] : liste[0]); ton('b5_quietsch');
      };

      // ---------- Ballaktionen ----------
      const passen = (von, an) => {
        if (ball.halter !== von || !an) return;
        const start = new THREE.Vector3(von.p.x, 1.25 + von.y, von.p.z);
        const vor = an.rollt > 0 || an.cut > 0 ? 0.55 : 0.3;
        const ziel = new THREE.Vector3(an.p.x + an.v.x * vor, 1.2, an.p.z + an.v.z * vor);
        const T = Math.max(0.26, start.distanceTo(ziel) / 13.5);
        // Abfangen: Verteidiger nah an der Passlinie
        let abfang = null;
        for (const d of gegnerVon(von)) {
          const ax = ziel.x - start.x, az = ziel.z - start.z, l2 = ax * ax + az * az || 1, u = ((d.p.x - start.x) * ax + (d.p.z - start.z) * az) / l2;
          if (u < 0.15 || u > 0.88) continue;
          const qx = start.x + ax * u, qz = start.z + az * u, dd = Math.hypot(d.p.x - qx, d.p.z - qz);
          const lang = Math.sqrt(l2) > 9 ? 1.35 : 1;   // lange Pässe sind riskanter
          // nur wer wirklich in der Passlinie steht und hinschaut (nicht gerade stolpert), kommt dran
          if (d.stun > 0 || dd > 0.65) continue;
          const schaut = Math.cos(Math.atan2(start.x - d.p.x, start.z - d.p.z) - d.yaw) > 0;
          if (Math.random() < 0.045 * d.k * lang * (schaut ? 1 : 0.5) * (1 - dd / 0.65 * 0.6) * (leicht && d.team === 1 ? 0.6 : 1)) { abfang = { d, u }; break; }
        }
        ball.zustand = 'flug'; ball.halter = null; ball.letzter = von;
        ball.flug = { art: 'pass', von, an, start, ziel, t: 0, T: abfang ? T * abfang.u : T, hoehe: Math.min(0.9, 0.2 + T * 0.4), abfang };
        letzterPass = von; passZeit = zeit; ton('b5_pass'); zaehl(abfang ? 'passAbgefangen' : 'pass');
      };
      // Wurf (Sprungwurf oder Korbleger). note: 'perfekt' | 'gut' | 'knapp' | 'daneben'
      const werfen = (x, note, o = {}) => {
        if (ball.halter !== x) return;
        const k = zielKorb(x.team), d = korbAbst(k, x.p), drei = istDreier(k, x.p), dc = o.deckung != null ? o.deckung : deck(x);
        const tempo = o.tempo != null ? o.tempo : Math.hypot(x.v.x, x.v.z);
        let c = o.korbleger ? Math.min(0.95, (o.dunk ? 0.95 : 0.86) * (1 - 0.6 * dc) * (0.85 + 0.15 * x.ausdauer) * (0.9 + 0.1 * x.k)) : trefferChance({ d, dreier: drei, deck: dc, note, ausdauer: x.ausdauer, koennen: x.k, tempo });
        if (x.team === 1 && leicht) c *= 0.82;
        if (x.team === 0 && heissT > 0 && !o.korbleger) c = Math.min(0.97, c * 1.18 + 0.05);
        const rein = Math.random() < c;
        // Foul beim Wurf? (nah dran und bedrängt)
        const v = naechsterGegner(x);
        const foul = v.y && v.d < (o.korbleger ? 1.0 : 0.75) && Math.random() < (o.korbleger ? 0.16 : 0.07) * (v.y.ctrlFoul ? 2.5 : 1);
        const start = new THREE.Vector3(x.p.x + Math.sin(x.yaw) * 0.2, (o.dunk ? 2.6 : 2.25) + x.y, x.p.z + Math.cos(x.yaw) * 0.2);
        const ring = new THREE.Vector3(k.x, RING_Y + 0.02, k.z);
        let ziel = ring.clone(), art = 'rein';
        if (!rein) {
          // früh = zu kurz (vorderer Ring), spät = zu lang (hinterer Ring/Brett), sonst seitlich
          const nx = (ring.x - start.x), nz = (ring.z - start.z), nl = Math.hypot(nx, nz) || 1, ux = nx / nl, uz = nz / nl;
          const kurz = note === 'daneben' || note === 'knapp' ? (o.frueh ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1);
          const seit = (Math.random() - 0.5) * 0.3;
          const luft = note === 'daneben' && dc > 0.5 && Math.random() < 0.5;   // Airball
          const r = luft ? 0.62 : 0.23 + Math.random() * 0.06;
          ziel = new THREE.Vector3(ring.x + ux * kurz * r - uz * seit, ring.y + (luft ? -0.3 : 0), ring.z + uz * kurz * r + ux * seit);
          art = luft ? 'luft' : kurz < 0 ? 'vorne' : 'hinten';
        }
        const T = o.dunk ? 0.28 : o.korbleger ? 0.5 : 0.72 + d * 0.06;
        const vel = new THREE.Vector3((ziel.x - start.x) / T, (ziel.y - start.y + 0.5 * G * T * T) / T, (ziel.z - start.z) / T);
        ball.zustand = 'flug'; ball.halter = null; ball.letzter = x;
        ball.flug = { art: 'wurf', von: x, start, ziel, t: 0, T, vel, rein, ergebnis: art, punkte: drei ? 3 : 2, korbleger: !!o.korbleger, dunk: !!o.dunk, geblockt: false, foul: foul ? v.y : null,
          assist: letzterPass && letzterPass.team === x.team && letzterPass !== x && zeit - passZeit < 4 ? letzterPass : null };
        if (o.dunk && x.team === 0) { zeitT = 0.75; schuettel = 0.5; }
        uhr = 24; x.st.wuerfe++; zaehl(o.dunk ? 'dunk' : o.korbleger ? 'korbleger' : drei ? 'dreier' : d > 4.6 ? 'mitteLang' : 'mitteKurz'); { const ty = o.dunk ? 'dunk' : o.korbleger ? 'korbleger' : drei ? 'dreier' : 'mittel'; dbg['deck:' + ty] = (dbg['deck:' + ty] || 0) + dc; dbg['c:' + ty] = (dbg['c:' + ty] || 0) + c; dbg['note:' + note] = (dbg['note:' + note] || 0) + 1; if (drei) dbg.dSum = (dbg.dSum || 0) + d; } if (rein) zaehl('rein:' + (o.dunk ? 'dunk' : o.korbleger ? 'korbleger' : drei ? 'dreier' : 'mittel')); if (foul) zaehl('wurfFoul'); if (drei) x.st.dreierVersuch = (x.st.dreierVersuch || 0) + 1;
        // Verteidiger springen mit (Contest)
        for (const g of gegnerVon(x)) if (g !== ctrl && dist(g.p, x.p) < 2.0 && Math.random() < 0.75) { g.haende = true; springen(g, 0.6); if (dist(g.p, x.p) < 1.3 && Math.random() < (leicht && g.team === 1 ? 0.25 : 0.5)) nach(0.1 + Math.random() * 0.12, () => blockVersuch(g)); }
        if (x === ctrl && !o.korbleger) info((drei ? 'Dreier' : o.art ? o.art.name : 'Wurf') + ' · ' + deckungName(dc) + ' · ' + timingName({ note, frueh: o.frueh }), 2.4);
      };
      const loslassen = () => {
        const m = Math.min(1.25, (zeit - wurfHalt.t0) / WURF_ZEIT), w = wurfHalt;
        wurfHalt = null; $('meter').hidden = true;
        const t = timing(m, w.w);
        if (w.frei) { freiwurfWerfen(ctrl, t.note, t.frueh); return; }
        const farbe = t.note === 'perfekt' ? '#7CFC9A' : t.note === 'gut' ? '#cfe8ff' : '#ffd166';
        if (t.note === 'perfekt') msg('Perfekt! 🟢', farbe, 0.8);
        werfen(ctrl, t.note, { deckung: w.deckung, tempo: w.tempo, frueh: t.frueh, art: w.art });
      };
      const korbleger = (x) => {
        const d = korbAbst(zielKorb(x.team), x.p), t = Math.hypot(x.v.x, x.v.z), dc = deck(x);
        const dunk = d < 1.7 && t > 3.2 && x.ausdauer > 0.35 && (dc < 0.5 || x.k > 1.15);
        springen(x, dunk ? 0.95 : 0.7); x.ausdauer = Math.max(0, x.ausdauer - (dunk ? 0.08 : 0.04));
        werfen(x, 'gut', { korbleger: true, dunk, deckung: dc });
        if (x === ctrl) msg(dunk ? 'DUNK! 💥' : 'Korbleger', dunk ? '#ffb347' : '#cfe8ff', 0.8);
      };
      const blockVersuch = (x) => {
        const f = ball.flug; if (!f || f.art !== 'wurf' || f.t > 0.32 || f.geblockt || f.von.team === x.team) return;
        const d = dist(x.p, f.von.p);
        if (d < 1.5 && Math.random() < (f.korbleger ? 0.38 : 0.3) * (x === ctrl ? 1.15 : x.k) * (f.dunk ? 0.3 : 1)) {
          f.geblockt = true; x.st.blk++;
          ballFrei(new THREE.Vector3(ball.p.x, ball.p.y, ball.p.z), new THREE.Vector3((Math.random() - 0.5) * 5, 1.2, (Math.random() - 0.5) * 5));
          msg(x.team === 0 ? 'BLOCK! ✋' : x.name + ' blockt!', x.team === 0 ? '#7CFC9A' : '#ffb4a2', 1.2); vib(25); ton('b5_jubel'); wucht.treffer(ball.p, 0.8, { farbe: x.team === 0 ? '#7CFC9A' : '#ffb4a2' });
        } else if (d < 0.7 && x === ctrl) x.ctrlFoul = 0.6;   // zu nah, zu wild: Foulgefahr
      };
      const klauVersuch = (x) => {
        const hb = ball.halter; if (!hb || hb.team === x.team || x.stun > 0) return;
        const d = dist(x.p, hb.p);
        if (d > 1.3) { if (x === ctrl) msg('Zu weit weg', '#ffd166', 0.6); x.stun = 0.3; return; }
        // von vorne leichter (Ball vor dem Körper), der Move macht es schwer
        const fx = Math.sin(hb.yaw), fz = Math.cos(hb.yaw), vorne = ((x.p.x - hb.p.x) * fx + (x.p.z - hb.p.z) * fz) / (d || 1);
        let c = (x === ctrl && !auto ? 0.22 : 0.13 * x.k) * (vorne > 0.2 ? 1.15 : 0.7) * (hb.moveT > 0 ? 0.4 : 1) * (hb.ich && !auto ? 0.8 : 1);
        if (leicht && x.team === 0) c *= 1.4;
        if (Math.random() < c) {
          ballFrei(new THREE.Vector3(hb.p.x, 0.9, hb.p.z), new THREE.Vector3((x.p.x - hb.p.x) * 1.6, 1.1, (x.p.z - hb.p.z) * 1.6)); x.st.stl++; zaehl('klau');
          if (x.team === 0) { msg('Geklaut! 🔥', '#7CFC9A', 1.0); vib(20); } else msg(x.name + ' klaut den Ball', '#ffb4a2', 1.0);
        } else {
          x.stun = 0.55;
          // Wer wild reingreift, foult
          if (d < 0.95 && Math.random() < (x === ctrl ? 0.3 : 0.12)) foulPfeifen(x, hb, false);
          else if (x === ctrl) msg('Daneben gegriffen', '#ffd166', 0.6);
        }
      };
      const dribbelMove = (x) => {
        if (x.moveT > 0 || x.ausdauer < 0.08) return;
        x.moveT = 0.55; x.ausdauer = Math.max(0, x.ausdauer - 0.07); ton('b5_quietsch');
        const g = naechsterGegner(x);
        const name = Math.random() < 0.5 ? 'Crossover' : 'Spin-Move';
        if (g.y && g.d < 1.7) {
          const chance = 0.42 * x.k / Math.max(0.7, g.y.k) * (0.7 + 0.3 * x.ausdauer) * (leicht && x.team === 0 ? 1.3 : 1);
          if (Math.random() < chance) {
            g.y.stun = 0.9; if (g.y.fig) g.y.fig.spiele('HitRecieve', { einmal: true });
            if (x.team === 0) msg(Math.random() < 0.25 ? 'Knöchelbrecher! 🔥' : name + '!', '#7CFC9A', 0.9);
          } else if (Math.random() < 0.1 && g.d < 1.0) { klauVersuch(g.y); }
          else if (x.team === 0) msg(name, '#cfe8ff', 0.6);
        } else if (x.team === 0) msg(name, '#cfe8ff', 0.5);
      };
      const blockRufen = (x) => {
        // die nächste Mitspielerin/der nächste Mitspieler (nicht in der Ecke) stellt einen Block neben deinem Verteidiger
        const g = naechsterGegner(x).y; if (!g) return;
        const kand = mitspieler(x).filter((y) => y.block <= 0).sort((a, b) => dist(a.p, x.p) - dist(b.p, x.p))[0]; if (!kand) return;
        kand.block = 3.2; kand.blockFuer = x; kand.rollt = 0; msg(kand.name + ' stellt den Block', '#d9b3ff', 0.9);
      };
      const foulPfeifen = (taeter, opfer, beimWurf, punkte = 2) => {
        if (zustand !== 'spiel' && !beimWurf) return;
        ton('b5_pfiff'); teamFouls[taeter.team]++; zaehl('foul');
        const bonus = teamFouls[taeter.team] > 4;
        info('Foul: ' + taeter.name + (beimWurf ? ' (beim Wurf)' : bonus ? ' · Teamfouls: Bonus' : ''), 2.2);
        if (beimWurf || bonus) { freiwurfStart(opfer, beimWurf ? punkte : 2); return; }
        // Einwurf von der Seite, gleiche Mannschaft behält den Ball
        zustand = 'tot'; nach(1.0, () => { if (!ende) einwurf(opfer.team, { seite: true, an: opfer }); });
      };

      // ---------- Ablauf ----------
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });
      // Aufstellung zu Beginn eines Angriffs: Ball beim Aufbau in der eigenen Hälfte, Abwehr wartet am Korb
      const einwurf = (t, o = {}) => {
        angriff = t; zustand = 'einwurf'; einwurfT = o.seite ? 0.8 : 1.1; uhr = o.seite ? Math.max(uhr, 14) : 24;
        const off = teamVon(t), def = teamVon(1 - t), k = zielKorb(t);
        // Verteidiger-Zuordnung: Größte Ähnlichkeit nach Position (einfach: gleiche Reihenfolge)
        def.forEach((d, i) => { d.mann = off[i]; d.haende = false; });
        if (!o.seite) {
          const aufbau = t === 0 ? (ctrl.team === 0 ? ctrl : ich) : off[0];
          const reihe = [aufbau].concat(off.filter((x) => x !== aufbau));
          reihe.forEach((x, i) => { const pl = welt(k, 17 + (i ? 2 + Math.random() * 3 : 0), i ? (i % 2 ? -4 : 4) * (0.5 + i * 0.35) : 0); x.p.set(pl.x, 0, pl.z); x.v.set(0, 0, 0); x.platz = GRUND[i]; x.yaw = k.s > 0 ? -Math.PI / 2 : Math.PI / 2; x.cut = 0; x.block = 0; x.rollt = 0; });
          def.forEach((x, i) => { const m = x.mann, pl = welt(k, Math.min(lokalU(k, m.p) - 2.5, 7 + i * 0.8), (m.p.z - MZ) * 0.6); x.p.set(pl.x, 0, pl.z); x.v.set(0, 0, 0); });
          halten(aufbau);
        } else {
          halten(o.an);
        }
        for (const x of S) { x.y = 0; x.vy = 0; x.stun = 0; }
        if (t === 1 && !auto) { const nah = team0.slice().sort((a, b) => dist(a.p, ball.halter.p) - dist(b.p, ball.halter.p))[0]; setCtrl(nah); }
        knopfModus = ''; knoepfe(); fastbreak = 0;
      };
      const ballwechsel = (grund, an = null) => {
        zustand = 'tot'; msg(grund, '#ffd166', 1.1); ton('b5_pfiff'); zaehl('wechsel:' + grund);
        const neu = 1 - angriff;
        nach(0.9, () => { if (!ende) einwurf(neu, an ? { seite: true, an } : {}); });
      };
      const korbErzielt = (f, punkte) => {
        const t = f.von.team; stand[t] += punkte; tafel(); netz(zielKorb(t).netz); ton('b5_netz'); vib(15);
        { const k = zielKorb(t), o = new THREE.Vector3(k.x, RING_Y - 0.1, k.z); wucht.treffer(o, f.dunk ? 1 : punkte === 3 ? 0.7 : 0.5, { farbe: t === 0 ? '#ffd166' : '#ff9d8a', gross: f.dunk ? 1.5 : 1.1, n: 20 }); if (t === 0 && (f.dunk || punkte === 3)) wucht.glanz('#ffb347'); }
        f.von.st.pkt += punkte; f.von.st.treffer++; if (punkte === 3) f.von.st.dreier++;
        if (f.assist) f.assist.st.ass++;
        const wer = f.von === ctrl ? 'Du' : f.von.name;
        msg((f.dunk ? 'DUNK! ' : punkte === 3 ? 'DREIER! ' : '') + '+' + punkte + ' · ' + wer + (f.assist ? ' (Vorlage ' + f.assist.name + ')' : ''), t === 0 ? '#7CFC9A' : '#ffb4a2', 1.6);
        if (spieluhr <= 0 && !f.korbleger) nach(0.7, () => { msg(t === 0 ? '🚨 BUZZER BEATER! ' + wer + ' trifft mit der Sirene!' : '🚨 Mit der Sirene! ' + f.von.name + ' trifft', t === 0 ? '#ffb703' : '#ffb4a2', 2.2); if (t === 0) { konfetti(zielKorb(0), 160); ton('b5_jubel'); vib([30, 40, 30, 40, 80]); schuettel = 0.6; } });
        if (t === 0) { ton('b5_jubel'); if (f.von.fig && !f.von.ich) f.von.fig.spiele('Jubeln', { einmal: true }); konfetti(zielKorb(0), f.dunk || punkte === 3 ? 90 : 45); if (f.dunk) schuettel = 0.7;
          serie++; if (serie >= 3 && heissT <= 0) { heissT = 40; hud.classList.add('b5-heiss'); nach(0.9, () => { msg('🔥 HEISS! Dein Team trifft fast alles', '#ffb703', 2.2); vib([20, 30, 20, 30, 40]); }); } }
        else { serie = 0; if (heissT > 0) { heissT = 0; hud.classList.remove('b5-heiss'); nach(0.9, () => msg('Abgekühlt – der Gegner hat getroffen', '#cfe8ff', 1.4)); } }
      };
      const freiwurfStart = (x, n) => {
        zustand = 'freiwurf'; angriff = x.team;
        const k = zielKorb(x.team), pl = welt(k, FREIWURF_U, 0);
        x.p.set(pl.x, 0, pl.z); x.v.set(0, 0, 0); x.yaw = Math.atan2(k.x - pl.x, k.z - pl.z);
        // die anderen stellen sich an die Zone
        const rest = S.filter((y) => y !== x); const lane = [[1.9, -2.85], [1.9, 2.85], [3.0, -2.85], [3.0, 2.85], [4.1, -2.85], [4.1, 2.85], [8.6, -4.2], [8.6, 4.2], [10.5, 0]];
        rest.sort((a, b) => (a.team === x.team) - (b.team === x.team)).forEach((y, i) => { const q = welt(k, lane[i][0], lane[i][1]); y.p.set(q.x, 0, q.z); y.v.set(0, 0, 0); y.yaw = Math.atan2(k.x - q.x, k.z - q.z); });
        halten(x); if (x.team === 0 && !auto) setCtrl(x);
        freiwurf = { schuetze: x, rest: n, n, bereit: false, w: 0.07 * x.k * (0.75 + 0.25 * x.ausdauer) * (leicht ? 1.6 : 1) };
        msg('Freiwurf · ' + x.name + (n > 1 ? ' · ' + n + ' Würfe' : ''), '#fff', 1.2);
        nach(1.2, () => { if (!freiwurf) return; freiwurf.bereit = true; if (x !== ctrl || auto) nach(0.6, () => { if (freiwurf && freiwurf.bereit) freiwurfWerfen(x, kiNote(x.k * 1.25, 0), Math.random() < 0.5); }); else info('Freiwurf: Wurf halten und im Grünen loslassen', 2.5); });
        knopfModus = ''; knoepfe();
      };
      const freiwurfWerfen = (x, note, frueh) => {
        if (!freiwurf || !freiwurf.bereit) return;
        freiwurf.bereit = false;
        const c = note === 'perfekt' ? 0.95 : note === 'gut' ? 0.8 : note === 'knapp' ? 0.4 : 0.08;
        const rein = Math.random() < c * (x.team === 1 && leicht ? 0.85 : 1);
        const k = zielKorb(x.team), start = new THREE.Vector3(x.p.x, 2.15, x.p.z), ring = new THREE.Vector3(k.x, RING_Y + 0.02, k.z);
        let ziel = ring.clone();
        if (!rein) { const ux = (ring.x - start.x) / (Math.hypot(ring.x - start.x, ring.z - start.z) || 1); ziel.x += ux * (frueh ? -0.24 : 0.24); ziel.z += (Math.random() - 0.5) * 0.15; }
        const T = 1.0, vel = new THREE.Vector3((ziel.x - start.x) / T, (ziel.y - start.y + 0.5 * G * T * T) / T, (ziel.z - start.z) / T);
        ball.zustand = 'flug'; ball.halter = null; ball.letzter = x;
        ball.flug = { art: 'freiwurf', von: x, start, ziel, t: 0, T, vel, rein, ergebnis: rein ? 'rein' : frueh ? 'vorne' : 'hinten', punkte: 1 };
        if (x === ctrl && !auto) info('Freiwurf · ' + timingName({ note, frueh }), 1.6);
      };
      const freiwurfDanach = (rein) => {
        const x = freiwurf.schuetze; freiwurf.rest--;
        if (freiwurf.rest > 0) { nach(1.0, () => { if (!freiwurf || ende) return; halten(x); freiwurf.bereit = true; if (x !== ctrl || auto) nach(0.6, () => { if (freiwurf && freiwurf.bereit) freiwurfWerfen(x, kiNote(x.k * 1.25, 0), Math.random() < 0.5); }); }); return; }
        freiwurf = null;
        if (rein) { zustand = 'tot'; nach(1.0, () => { if (!ende) einwurf(1 - x.team); }); }
        else { zustand = 'spiel'; }   // letzter daneben: Rebound läuft
      };
      // Schlussphase: knappes Spiel kurz vor Schluss wird angesagt, die letzten fünf Sekunden ticken, die Sirene kommt bei null –
      // ein Wurf, der dann schon in der Luft ist, zählt noch (Buzzer Beater)
      let sirene = false, tickS = 99, crunch = 0;
      const schlussphase = () => {
        const letztes = vNr >= viertelAnzahl, s = Math.ceil(spieluhr), nah = Math.abs(stand[0] - stand[1]) <= 5;
        if (letztes && nah && s <= 30 && s > 6 && crunch !== vNr) { crunch = vNr; msg('⏱ Crunch Time! ' + stand[0] + ' : ' + stand[1], '#ffd166', 2); hud.classList.add('b5-schluss'); vib([15, 60, 15]); }
        if (s <= 5 && s > 0 && s < tickS) { tickS = s; ton('b5_brett'); }
        if (spieluhr <= 0 && !sirene && ball.flug && ball.flug.art === 'wurf') { sirene = true; ton('b5_horn'); if (ball.flug.von.team === 0 && !ball.flug.korbleger) zeitT = 0.9; }
      };
      const viertelEnde = () => {
        if (!sirene) ton('b5_horn'); sirene = false; tickS = 99; hud.classList.remove('b5-schluss'); zustand = 'tot'; if (wurfHalt) { wurfHalt = null; $('meter').hidden = true; }
        if (vNr >= viertelAnzahl && stand[0] !== stand[1]) { spielEnde(); return; }
        vNr++; teamFouls[0] = teamFouls[1] = 0; spieluhr = vNr > viertelAnzahl ? 60 : viertel;
        for (const x of S) x.ausdauer = Math.min(1, x.ausdauer + 0.45);
        msg(vNr > viertelAnzahl ? 'Unentschieden – Verlängerung!' : 'Viertel ' + (vNr - 1) + ' vorbei', '#ffd166', 2.0);
        $('viertel').textContent = vNr > viertelAnzahl ? 'Verlängerung' : 'Viertel ' + vNr;
        nach(2.2, () => { if (!ende) einwurf(vNr % 2 ? 0 : 1); });
      };

      // ---------- KI ----------
      const zuPlatz = (x, k, nr, tempo = 3.8) => { const p = welt(k, PLAETZE[nr][0], PLAETZE[nr][1]); return { x: p.x, z: p.z, tempo }; };
      const kiAngriff = (x, dt) => {
        const k = zielKorb(x.team), u = lokalU(k, x.p);
        if (ball.halter === x) {
          x.halt += dt;
          const d = korbAbst(k, x.p), dc = deck(x), drei = istDreier(k, x.p);
          // Mitspielerin/Mitspieler ruft (ich, wenn ich nicht den Ball habe)
          if (x.team === 0 && ctrl !== x && ctrl.ruf > 0 && frei(ctrl) > 1.6 && x.halt > 0.3) { passen(x, ctrl); return; }
          // Ballvortrag: erst über die Mittellinie
          if (u > 11) { const z = welt(k, 8.6, (x.p.z - MZ) * 0.5); return { x: z.x, z: z.z, tempo: fastbreak > 0 ? 6.0 : 4.6 }; }
          if (d < 2.2 && (dc < 0.75 || Math.random() < dt * 2)) { korbleger(x); return; }
          // Werten: eigener Wurf gegen bester Pass
          const eigen = wurfWert({ d, dreier: drei, deck: dc, ausdauer: x.ausdauer, koennen: x.k });
          let best = null, bw = -1;
          for (const y of mitspieler(x)) { const w = offenerWurfWert(y) + (y.rollt > 0 ? 0.25 : 0) + (y.cut > 0 ? 0.2 : 0); if (w > bw) { bw = w; best = y; } }
          const rest = Math.min(uhr, spieluhr), druck = rest < 4 ? 0.5 : rest < 8 ? 0.22 : 0;
          if (Math.min(uhr, spieluhr) < 1.5) { werfen(x, kiNote(x.k, dc), { deckung: dc, frueh: Math.random() < 0.5 }); return; }
          if (x.halt > 0.25 && eigen > 1.04 - druck && Math.random() < dt * 3.0) { werfen(x, kiNote(x.k, dc), { deckung: dc, frueh: Math.random() < 0.5 }); return; }
          if (x.halt > 0.65 && best && bw > eigen + 0.3 && Math.random() < dt * 2.2) { passen(x, best); return; }
          if (x.halt > 3.2 && best && Math.random() < dt * 1.0) { passen(x, best); return; }
          // Block rufen (Pick-and-Roll) am Aufbau
          if (x.halt > 1.0 && u > 6 && Math.random() < dt * 0.35 && !mitspieler(x).some((y) => y.block > 0)) blockRufen(x);
          if (x.moveT <= 0 && dc > 0.5 && Math.random() < dt * 0.5) dribbelMove(x);
          // Zum Korb ziehen, wenn der Weg frei ist; sonst Raum suchen
          const g = naechsterGegner(x).y, zx = k.x - x.p.x, zz = k.z - x.p.z, l = Math.hypot(zx, zz) || 1;
          let sx = zx / l, sz = zz / l;
          const blockiert = g && dist(g.p, x.p) < 1.6 && ((g.p.x - x.p.x) * sx + (g.p.z - x.p.z) * sz) > 0.3;
          if (blockiert) { const seite = ((g.p.x - x.p.x) * sz - (g.p.z - x.p.z) * sx) > 0 ? -1 : 1; sx = sx * 0.3 - sz * seite; sz = sz * 0.3 + sx * seite; }
          // Blocksteller nutzen
          const bs = mitspieler(x).find((y) => y.block > 0 && y.blockFuer === x);
          if (bs && dist(bs.p, x.p) > 0.8 && x.block <= 0) { const q = { x: bs.p.x + (bs.p.x - (g ? g.p.x : bs.p.x)) * 0.6, z: bs.p.z + (bs.p.z - (g ? g.p.z : bs.p.z)) * 0.6 }; return { x: q.x, z: q.z, tempo: 4.4 }; }
          return { x: x.p.x + sx * 3, z: x.p.z + sz * 3, tempo: blockiert ? 3.2 : 4.6 };
        }
        // ohne Ball
        if (x.block > 0) {
          x.block -= dt; const hb = x.blockFuer, g = hb ? naechsterGegner(hb).y : null;
          if (hb && g && ball.halter === hb) {
            // neben den Verteidiger stellen, auf der Seite zum Korb abgewandt
            const ax = g.p.x - hb.p.x, az = g.p.z - hb.p.z, l = Math.hypot(ax, az) || 1;
            const q = { x: g.p.x + az / l * 0.55, z: g.p.z - ax / l * 0.55 };
            if (dist(x.p, q) < 0.35) { x.steht = true; if (dist(hb.p, x.p) > 2.2 && x.block < 2.2) { x.block = 0; x.rollt = 2.4; } return null; }
            x.steht = false; return { x: q.x, z: q.z, tempo: 4.8 };
          }
          x.block = 0;
        }
        x.steht = false;
        if (x.rollt > 0) { x.rollt -= dt; const z = welt(k, 1.6, x.p.z > MZ ? 1.2 : -1.2); return { x: z.x, z: z.z, tempo: 5.2 }; }
        if (fastbreak > 0 && u > 6) { const z = welt(k, 2 + Math.random(), (x.platz % 2 ? -1 : 1) * 3.4); return { x: z.x, z: z.z, tempo: 6.2 }; }
        // Backdoor-Cut, wenn der Verteidiger nicht aufpasst; sonst auf den Platz
        x.cutT -= dt;
        if (x.cut > 0) { x.cut -= dt; const z = welt(k, 1.2, (x.p.z > MZ ? 1 : -1) * 0.9); return { x: z.x, z: z.z, tempo: 5.4 }; }
        if (x.cutT <= 0) {
          x.cutT = 4 + Math.random() * 5;
          const m = gegnerVon(x).find((g) => g.mann === x), hinter = m && lokalU(k, m.p) > lokalU(k, x.p) + 0.4;
          if (hinter && Math.random() < 0.6 || Math.random() < 0.18) { x.cut = 1.4; return null; }
          const frei2 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !mitspieler(x).some((y) => y.platz === n));
          x.platz = frei2[Math.floor(Math.random() * frei2.length)];
        }
        // nicht auf dem Platz eines anderen stehen, Abstand zum Ball halten
        for (const y of mitspieler(x)) if (y.platz === x.platz && y !== ball.halter) x.platz = (x.platz + 1) % PLAETZE.length;
        const z = zuPlatz(x, k, x.platz);
        if (ball.halter && ball.halter.team === x.team && dist(z, ball.halter.p) < 2.6) x.platz = (x.platz + 2) % PLAETZE.length;
        return z;
      };
      const kiAbwehr = (x, dt) => {
        const k = eigenKorb(x.team), m = x.mann || naechsterGegner(x).y; if (!m) return null;
        const hb = ball.halter, mitBall = hb === m;
        // Fastbreak: erst zurück in die Zone
        if (lokalU(k, x.p) > 13 && lokalU(k, m.p) < lokalU(k, x.p)) { const z = welt(k, 3, (x.p.z - MZ) * 0.3); return { x: z.x, z: z.z, tempo: 6.0 }; }
        // Aushelfen: Ball dringt zum Korb, sein Verteidiger ist geschlagen → wer am weitesten vom Ball weg deckt, hilft
        if (hb && hb.team !== x.team && !mitBall && korbAbst(k, hb.p) < 4.6) {
          const vd = S.find((y) => y.mann === hb);
          const geschlagen = !vd || dist(vd.p, hb.p) > 1.7 || lokalU(k, vd.p) > lokalU(k, hb.p) + 0.3;
          if (geschlagen) {
            const helfer = teamVon(x.team).filter((y) => y !== vd && y !== ctrl).sort((a, b) => dist(b.mann ? b.mann.p : b.p, hb.p) - dist(a.mann ? a.mann.p : a.p, hb.p))[0];
            if (helfer === x) { const z = { x: hb.p.x + (k.x - hb.p.x) * 0.35, z: hb.p.z + (k.z - hb.p.z) * 0.35 }; x.haende = true; return { x: z.x, z: z.z, tempo: 5.6 }; }
          }
        }
        const zx = k.x - m.p.x, zz = k.z - m.p.z, l = Math.hypot(zx, zz) || 1;
        // Abstand: am Ball eng, Schützen weit draußen eng (Closeout), weit weg vom Ball absinken Richtung Zone
        const bp = hb ? hb.p : ball.p, weitVomBall = dist(m.p, bp);
        const drohung = istDreier(k, m.p) && m.k > 1.05;
        let abst = mitBall ? (korbAbst(k, m.p) > 8.5 ? 1.6 : 1.0) : weitVomBall > 8 ? 3.0 : drohung ? 1.6 : 2.2;
        let ziel = { x: m.p.x + zx / l * abst, z: m.p.z + zz / l * abst };
        if (!mitBall) { ziel.x += (bp.x - ziel.x) * (weitVomBall > 6 ? 0.25 : 0.12); ziel.z += (bp.z - ziel.z) * (weitVomBall > 6 ? 0.25 : 0.12); }
        x.haende = mitBall && dist(x.p, m.p) < 1.6;
        // Closeout: Mann bekommt gerade den Ball
        if (mitBall && hb && hb.halt < 0.9 && dist(x.p, m.p) > 1.8) return { x: ziel.x, z: ziel.z, tempo: 6.0 };
        if (mitBall && dist(x.p, m.p) < 1.2 && Math.random() < dt * 0.16 * x.k * (leicht && x.team === 1 ? 0.5 : 1)) klauVersuch(x);
        return { x: ziel.x, z: ziel.z, tempo: 4.6 * (0.85 + x.k * 0.15) };
      };
      // Rebound: die zwei Nächsten jedes Teams laufen zum Landepunkt; Verteidiger zwischen Gegner und Korb boxen aus
      const landePunkt = () => {
        const v = ball.v, p = ball.p, a = 0.5 * G, b = v.y, c = p.y - 1.6;
        const t = (b + Math.sqrt(Math.max(0, b * b + 4 * a * c))) / (2 * a);
        return { x: klemm(p.x + v.x * t, FELD.x0 + 0.3, FELD.x1 - 0.3), z: klemm(p.z + v.z * t, FELD.z0 + 0.3, FELD.z1 - 0.3) };
      };
      const kiRebound = (x) => {
        const lp = landePunkt();
        const g = naechsterGegner(x).y;
        // Ausboxen: Gegner vor mir zum Ball? Ich stelle mich zwischen ihn und den Ball
        if (g && dist(g.p, x.p) < 1.4 && dist(g.p, lp) < dist(x.p, lp) + 0.6) { const q = { x: g.p.x + (lp.x - g.p.x) * 0.45, z: g.p.z + (lp.z - g.p.z) * 0.45 }; return { x: q.x, z: q.z, tempo: 5.2 }; }
        return { x: lp.x, z: lp.z, tempo: 5.4 };
      };

      // ---------- Bewegung ----------
      const camZiel = new THREE.Vector3(46, 1, MZ);
      const richtungAusEingabe = (mx, my) => {
        if (Math.hypot(mx, my) < 0.15) return null;
        const fx = camZiel.x - camera.position.x, fz = camZiel.z - camera.position.z, l = Math.hypot(fx, fz) || 1;
        const vx = fx / l, vz = fz / l, rx = -vz, rz = vx;
        const dx = vx * my + rx * mx, dz = vz * my + rz * mx, ll = Math.hypot(dx, dz) || 1;
        return { x: dx / ll, z: dz / ll, s: Math.min(1, Math.hypot(mx, my)) };
      };
      const bewege = (x, ziel, dt, sprintet = false) => {
        let wx = 0, wz = 0;
        if (ziel) { const dx = ziel.x - x.p.x, dz = ziel.z - x.p.z, d = Math.hypot(dx, dz); if (d > 0.1) { const t = Math.min(ziel.tempo * (0.72 + 0.28 * x.ausdauer), d * 3.4); wx = dx / d * t; wz = dz / d * t; } }
        if (x.stun > 0) { wx *= 0.2; wz *= 0.2; }
        if (x.steht) { wx = 0; wz = 0; }
        if (ball.halter === x) { wx *= 0.92; wz *= 0.92; }
        if (x.moveT > 0) { wx *= 1.25; wz *= 1.25; }
        if (x === ctrl && wurfHalt) { wx *= 0.12; wz *= 0.12; }
        if (x.haende && x !== ctrl) { wx *= 0.85; wz *= 0.85; }
        const a = Math.min(1, dt * (x === ctrl ? 9 : 6.5));
        x.v.x += (wx - x.v.x) * a; x.v.z += (wz - x.v.z) * a;
        x.p.x += x.v.x * dt; x.p.z += x.v.z * dt;
        // Ausdauer: Sprint kostet, Stehen erholt
        const t = Math.hypot(x.v.x, x.v.z);
        x.ausdauer = klemm(x.ausdauer + dt * (t > 5.3 || sprintet && t > 3 ? -0.075 : t > 3 ? -0.012 : 0.05), 0, 1);
      };
      // Blöcke: ein Verteidiger, der in einen stehenden Blocksteller läuft, bleibt hängen (oder es wird übergeben)
      const bloecke = () => {
        for (const bs of S) {
          if (!bs.steht) continue;
          for (const g of gegnerVon(bs)) {
            if (g.stun > 0 || dist(g.p, bs.p) > 0.72) continue;
            if (g.mann !== bs.blockFuer) continue;
            const helfer = gegnerVon(bs).find((y) => y.mann === bs);
            if (helfer && helfer !== ctrl && g !== ctrl && Math.random() < 0.3) { const tmp = g.mann; g.mann = helfer.mann; helfer.mann = tmp; if (bs.team === 0) info('Die Abwehr übergibt', 1.2); }
            else { g.stun = 0.85; if (bs.team === 0) msg('Block sitzt!', '#d9b3ff', 0.7); }
            bs.block = 0; bs.steht = false; bs.rollt = 2.4;
          }
        }
      };
      const trennen = () => {
        for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
          const a = S[i], b = S[j], dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz);
          if (d < 0.6 && d > 1e-4) {
            const k = (0.6 - d), nx = dx / d, nz = dz / d;
            const wa = a.steht ? 0 : b.steht ? 1 : 0.5, wb = 1 - wa;
            a.p.x -= nx * k * wa; a.p.z -= nz * k * wa; b.p.x += nx * k * wb; b.p.z += nz * k * wb;
          }
        }
        for (const x of S) { x.p.x = klemm(x.p.x, FELD.x0 + 0.25, FELD.x1 - 0.25); x.p.z = klemm(x.p.z, FELD.z0 + 0.25, FELD.z1 - 0.25); }
      };

      // ---------- Ball: Flug, Ring, Brett, frei ----------
      const ringKontakt = (k) => {
        // einfacher Ring-Abprall: Ball nahe am Ringrohr → Richtung vom Ringmittelpunkt weg nach oben
        const dx = ball.p.x - k.x, dz = ball.p.z - k.z, r = Math.hypot(dx, dz) || 1;
        const nx = dx / r, nz = dz / r;
        const weit = Math.random() < 0.2 ? 1.6 : 1;   // ab und zu ein langer Rebound
        ball.v.set(nx * (0.9 + Math.random() * 1.3) * weit + (Math.random() - 0.5) * 0.9, 1.8 + Math.random() * 1.9, nz * (0.9 + Math.random() * 1.3) * weit + (Math.random() - 0.5) * 0.9);
        ton('b5_ring'); netz(k.netz); wucht.treffer(ball.p, 0.28, { farbe: '#ffd9b8', n: 6 });
      };
      const ballTick = (dt) => {
        if (ball.zustand === 'gehalten' && ball.halter) {
          const x = ball.halter, fx = Math.sin(x.yaw), fz = Math.cos(x.yaw);
          if ((x === ctrl && wurfHalt) || (zustand === 'freiwurf')) { const kk = x === ctrl && wurfHalt ? Math.min(1, (zeit - wurfHalt.t0) / 0.5) : 0; ball.p.set(x.p.x + fx * 0.22, 1.15 + kk * 1.05 + x.y, x.p.z + fz * 0.22); return; }
          const tempo = Math.hypot(x.v.x, x.v.z);
          if (zustand === 'spiel' || tempo > 0.4) {
            ball.dribT += dt * (2.1 + tempo * 0.38);
            const ph = ball.dribT % 1, hoehe = 0.14 + Math.abs(Math.cos(ph * Math.PI)) * 0.8;
            if (ph < (ball._ph || 0) && dist(x.p, camera.position) < 22) ton('b5_dribbel');
            ball._ph = ph;
            const seite = x.moveT > 0 ? -1 : 1, sx = Math.cos(x.yaw) * 0.3 * seite, sz = -Math.sin(x.yaw) * 0.3 * seite;
            ball.p.set(x.p.x + fx * 0.3 + sx, BODEN + hoehe + x.y * 0.5, x.p.z + fz * 0.3 + sz);
          } else ball.p.set(x.p.x + fx * 0.3, 1.05 + x.y, x.p.z + fz * 0.3);
          return;
        }
        if (ball.zustand === 'flug' && ball.flug) {
          const f = ball.flug; f.t += dt;
          if (f.art === 'pass') {
            const u = Math.min(1, f.t / f.T);
            ball.p.lerpVectors(f.start, f.ziel, u); ball.p.y += Math.sin(u * Math.PI) * f.hoehe;
            if (u >= 1) {
              if (f.abfang) { const d = f.abfang.d; d.st.stl++; halten(d); msg(d.team === 0 ? 'Abgefangen! 🔥' : d.name + ' fängt den Pass ab', d.team === 0 ? '#7CFC9A' : '#ffb4a2', 1.1); umschalten(d.team); }
              else halten(f.an);
            }
            return;
          }
          // Wurf / Freiwurf: echte Wurfparabel
          const u = Math.min(1, f.t / f.T);
          ball.p.set(f.start.x + f.vel.x * f.t, f.start.y + f.vel.y * f.t - 0.5 * G * f.t * f.t, f.start.z + f.vel.z * f.t);
          if (u >= 1) {
            const k = zielKorb(f.von.team);
            if (f.rein) {
              ball.zustand = 'netz'; ball.p.set(k.x, RING_Y - 0.05, k.z); ball.v.set((Math.random() - 0.5) * 0.3, -2.2, (Math.random() - 0.5) * 0.3);
              if (f.art === 'freiwurf') { stand[f.von.team]++; tafel(); netz(k.netz); ton('b5_netz'); f.von.st.pkt++; f.von.st.treffer++; msg('+1 · ' + (f.von === ctrl ? 'Du' : f.von.name), f.von.team === 0 ? '#7CFC9A' : '#ffb4a2', 0.9); freiwurfDanach(true); return; }
              korbErzielt(f, f.punkte);
              if (f.foul) { info('Und eins! Foul beim Wurf', 1.8); const opfer = f.von; nach(1.2, () => { if (!ende) freiwurfStart(opfer, 1); }); }
              else { zustand = 'tot'; const t = f.von.team, um = spieluhr <= 0; nach(um ? 2.4 : 1.2, () => { if (ende) return; if (um) viertelEnde(); else einwurf(1 - t); }); }
              return;
            }
            // daneben: Ring oder Luft
            ball.zustand = 'frei'; ball.halter = null; ball.flug = null; ball.v.copy(f.vel); ball.v.y -= G * f.T;
            if (f.ergebnis === 'luft') { if (f.von === ctrl) msg('Airball …', '#ffb4a2', 0.9); }
            else ringKontakt(k);
            if (f.art === 'freiwurf') { freiwurfDanach(false); return; }
            if (f.foul) { const opfer = f.von; zustand = 'tot'; nach(0.6, () => { if (!ende) foulPfeifen(f.foul, opfer, true, f.punkte); }); return; }
            uhr = 14;
          }
          return;
        }
        if (ball.zustand === 'frei' || ball.zustand === 'netz') {
          ball.v.y -= G * dt; ball.p.addScaledVector(ball.v, dt);
          if (ball.p.y < BODEN + BALL_R) { ball.p.y = BODEN + BALL_R; ball.v.y = Math.abs(ball.v.y) * 0.64; ball.v.x *= 0.86; ball.v.z *= 0.86; if (ball.v.y > 0.8) ton('b5_dribbel'); if (ball.v.y < 0.4) ball.v.y = 0; }
          // Brett
          for (const k of KOERBE) {
            const vorn = (ball.p.x - k.brett) * k.s;
            if (vorn < BALL_R && vorn > -0.15 && Math.abs(ball.p.z - k.z) < 0.9 && ball.p.y > 2.9 && ball.p.y < 4.0 && ball.v.x * k.s < 0) { ball.v.x = -ball.v.x * 0.6; ball.p.x = k.brett + k.s * BALL_R; ton('b5_brett'); }
          }
          if (ball.zustand === 'netz') { if (ball.p.y < 1.6) ball.zustand = 'frei'; return; }
          if (zustand !== 'spiel') return;
          // fangen: wer nah dran ist und hochkommt (Ausboxen: Verteidiger etwas im Vorteil)
          let best = null, bw = 1e9;
          for (const x of S) {
            const d = Math.hypot(ball.p.x - x.p.x, ball.p.z - x.p.z), reich = 2.45 + x.y + (x.k - 1) * 0.2;
            if (d < 0.8 && ball.p.y < reich) { const w = d - (x.team !== angriff ? 0.12 : 0) - Math.random() * 0.15; if (w < bw) { bw = w; best = x; } }
          }
          if (best) {
            const warAngriff = angriff, warWurf = ball.letzter && ball.v.y !== 0;
            halten(best);
            if (warWurf) best.st.reb++;
            zaehl(best.team !== warAngriff ? 'rebDef' : 'rebOff');
            if (best.team !== warAngriff) {
              umschalten(best.team);
              msg(best.team === 0 ? (best === ctrl ? 'Rebound!' : best.name + ' holt den Rebound') : best.name + ' holt den Ball', best.team === 0 ? '#cfe8ff' : '#ffb4a2', 0.8);
            } else if (best.team === 0) msg('Offensiv-Rebound!', '#cfe8ff', 0.7);
            return;
          }
          if (!imFeld(ball.p, 0.4) && ball.p.y < 1.5) {
            const neu = ball.letzter && ball.letzter.team === angriff ? 1 - angriff : angriff;
            const an = teamVon(neu).slice().sort((a, b) => dist(a.p, ball.p) - dist(b.p, ball.p))[0];
            an.p.set(klemm(ball.p.x, FELD.x0 + 0.4, FELD.x1 - 0.4), 0, klemm(ball.p.z, FELD.z0 + 0.4, FELD.z1 - 0.4));
            if (neu !== angriff) ballwechsel('Aus', an); else { zustand = 'tot'; msg('Aus', '#ffd166', 0.9); nach(0.8, () => { if (!ende) einwurf(neu, { seite: true, an }); }); }
            ball.zustand = 'tot';
          }
        }
      };
      // Ballbesitz wechselt im laufenden Spiel (Steal, Rebound, Abfangen): Fastbreak möglich
      const umschalten = (t) => {
        angriff = t; uhr = 24; fastbreak = 2.6;
        teamVon(1 - t).forEach((d, i) => { d.mann = teamVon(t)[i]; });
        if (t === 1 && !auto) { const nah = team0.slice().sort((a, b) => dist(a.p, ball.p) - dist(b.p, ball.p))[0]; setCtrl(nah); }
        knopfModus = '';
      };

      // ---------- Figuren darstellen ----------
      const _hz = new THREE.Vector3(), _sp = new THREE.Vector3();
      const zeichne = (x, dt) => {
        if (x.y > 0 || x.vy > 0) { x.vy -= G * dt; x.y += x.vy * dt; if (x.y <= 0) { x.y = 0; x.vy = 0; } }
        const tempo = Math.hypot(x.v.x, x.v.z);
        let zielYaw = null;
        if (x.team !== angriff && x.mann && zustand === 'spiel') zielYaw = Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z);   // Verteidiger schauen zum Ball
        else if (tempo > 0.3) zielYaw = Math.atan2(x.v.x, x.v.z);
        else { const k = zielKorb(x.team); zielYaw = x.team === angriff ? Math.atan2(k.x - x.p.x, k.z - x.p.z) : Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z); }
        if (ball.flug && ball.flug.von === x && ball.flug.art !== 'pass' && ball.flug.t < 0.3) { const k = zielKorb(x.team); zielYaw = Math.atan2(k.x - x.p.x, k.z - x.p.z); }
        if (x === ctrl && wurfHalt) { const k = zielKorb(x.team); zielYaw = Math.atan2(k.x - x.p.x, k.z - x.p.z); }
        let d = zielYaw - x.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); x.yaw += d * Math.min(1, dt * (x.moveT > 0 ? 16 : 9));
        const f = x.fig; if (!f) return;
        f.group.position.set(x.p.x, x.y, x.p.z); if (f.group.rotation.order !== 'YXZ') f.group.rotation.order = 'YXZ';
        const verteidigt = x.team !== angriff && zustand === 'spiel' && tempo < 3.4;
        f.group.rotation.set(x.y > 0.05 ? -0.05 : verteidigt ? 0.16 : Math.min(0.14, tempo * 0.022), x.yaw, x.moveT > 0 ? Math.sin(x.moveT * 11) * 0.12 : 0);
        const anim = x.y > 0.05 ? 'Idle' : tempo > 3 ? 'Run' : tempo > 0.35 ? 'Walk' : 'Idle';
        if (anim !== x.anim && !(x.stun > 0.5 && x.anim === 'HitRecieve')) { f.spiele(anim, anim === 'Run' ? { tempo: Math.min(1.3, tempo / 4.6) } : anim === 'Walk' ? { tempo: Math.min(1.3, tempo / 2.2) } : {}); x.anim = anim; }
        if (!x.ich && f.update) f.update(dt);
        // Hände: Ball führen, werfen, verteidigen (Hände hoch)
        const H = f.hand;
        if (H) {
          const hatBall = ball.halter === x, wirft = ball.flug && ball.flug.von === x && ball.flug.art !== 'pass' && ball.flug.t < 0.22;
          for (const s of ['R', 'L']) {
            const hh = H[s]; if (!hh) continue;
            const hoch = x.haende && !hatBall;
            const will = hatBall ? (s === 'R' || (x === ctrl && wurfHalt) || zustand === 'freiwurf' ? 1 : 0) : wirft || hoch ? 1 : 0;
            hh.w += (will - hh.w) * Math.min(1, dt * 12);
            if (hh.w > 0.01) {
              hh.ziel = hh.ziel || new THREE.Vector3();
              if (hoch) { const sx = Math.cos(x.yaw) * (s === 'R' ? -0.3 : 0.3), sz = -Math.sin(x.yaw) * (s === 'R' ? -0.3 : 0.3); _hz.set(x.p.x + Math.sin(x.yaw) * 0.25 + sx, 2.15 + x.y, x.p.z + Math.cos(x.yaw) * 0.25 + sz); }
              else { _hz.copy(ball.p); _hz.y += 0.08; if (s === 'L') { _hz.x -= Math.cos(x.yaw) * 0.12; _hz.z += Math.sin(x.yaw) * 0.12; } }
              hh.ziel.copy(_hz); hh.faust = 0.15; hh.pol = hh.pol || new THREE.Vector3(0, -1, 0);
            }
          }
        }
        x.marke.position.set(x.p.x, BODEN + 0.012, x.p.z);
      };

      // ---------- Kamera: Fernsehblick von der Seitenlinie ----------
      const _cp = new THREE.Vector3(), _ct = new THREE.Vector3();
      camera.position.set(46, 6.2, -7.2);
      const kamera = (dt) => {
        const fokus = ball.p;
        const cx = klemm(fokus.x, 40.2, 51.8);
        _cp.set(cx, 6.3, -7.0);
        const k = zielKorb(angriff);
        _ct.set(fokus.x * 0.78 + k.x * 0.22, 0.8, MZ + (fokus.z - MZ) * 0.35);
        camera.position.lerp(_cp, Math.min(1, dt * 2.4)); camZiel.lerp(_ct, Math.min(1, dt * 3)); camera.lookAt(camZiel);
      };

      // ---------- Ende ----------
      const boxScore = () => {
        const zeile = (x) => '<tr' + (x === ich ? ' class="ich"' : '') + '><td>' + (x === ich ? 'Du' : x.name) + '</td><td>' + x.st.pkt + '</td><td>' + x.st.reb + '</td><td>' + x.st.ass + '</td><td>' + x.st.stl + '</td><td>' + x.st.blk + '</td><td>' + x.st.treffer + '/' + x.st.wuerfe + '</td></tr>';
        const tab = (t, name) => '<table><caption>' + name + '</caption><tr><th></th><th>Pkt</th><th>Reb</th><th>Ass</th><th>Stl</th><th>Blk</th><th>Würfe</th></tr>' + teamVon(t).map(zeile).join('') + '</table>';
        const mvp = S.slice().sort((a, b) => (b.st.pkt + b.st.reb + b.st.ass * 1.5 + b.st.stl * 2 + b.st.blk * 2) - (a.st.pkt + a.st.reb + a.st.ass * 1.5 + a.st.stl * 2 + a.st.blk * 2))[0];
        return '<h2>' + (stand[0] > stand[1] ? 'Gewonnen! ' : stand[0] === stand[1] ? 'Unentschieden ' : 'Verloren ') + stand[0] + ' : ' + stand[1] + '</h2><p class="b5-mvp">Beste Spielerin / bester Spieler: <b>' + (mvp === ich ? 'Du' : mvp.name) + '</b> (' + mvp.st.pkt + ' Pkt, ' + mvp.st.reb + ' Reb, ' + mvp.st.ass + ' Ass)</p>' +
          '<div class="b5-tabs">' + tab(0, teamName) + tab(1, gegnerName) + '</div><button type="button" class="b5-ok hud-interactive" data-k="fertig">Weiter</button>';
      };
      const spielEnde = () => {
        ende = true; zustand = 'ende'; ton('b5_horn');
        const e = $('ende'); e.innerHTML = boxScore(); e.hidden = false;
        const ok = e.querySelector('[data-k="fertig"]'); ok.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); beenden(false); });
        if (auto) nach(0.5, () => beenden(false));
      };
      const beenden = (abbruch) => {
        if (!lauf) return;
        lauf = null; ende = true;
        document.removeEventListener('keydown', tasten, true); document.removeEventListener('keyup', tastenHoch, true);
        hud.remove(); root.classList.remove('sb-modus');
        scene.remove(ballMesh, ballSchatten, steuerMarke, passPfeil, blockMarke); fx.weg();
        for (const o of versteckt) o.visible = true;
        for (const x of S) { scene.remove(x.marke); if (x.fig && x.fig.hand) for (const s of ['R', 'L']) if (x.fig.hand[s]) x.fig.hand[s].w = 0; if (!x.ich && x.fig) scene.remove(x.fig.group); if (x.fig) x.fig.group.rotation.set(0, x.fig.group.rotation.y, 0); }
        if (ich.fig) ich.fig.group.position.y = 0;
        steuerung.fremd = false; steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        fertig({ wir: stand[0], die: stand[1], sieg: stand[0] > stand[1], abbruch: !!abbruch, ...ich.st, team: S.map((x) => ({ name: x === ich ? 'Du' : x.name, team: x.team, ...x.st })) });
      };

      // ---------- Jedes Bild ----------
      tafel(); einwurf(0); zustand = 'start'; msg(teamName + ' gegen ' + gegnerName, '#fff', 1.8); info('Du steuerst immer die Person mit dem Ball. In der Abwehr: „Wechseln“.', 4);
      nach(1.8, () => { if (!ende) { zustand = 'einwurf'; einwurfT = 0.4; } });
      lauf = {
        stand: () => ({ wir: stand[0], die: stand[1], angriff, zustand, viertel: vNr, spieluhr: Math.ceil(spieluhr), uhr: Math.ceil(uhr), ballBei: ball.halter ? (ball.halter === ctrl ? 'ctrl:' + ball.halter.name : ball.halter.name) : ball.zustand, ctrl: ctrl.name }),
        uhrStellen: (s, v) => { spieluhr = s; if (v) vNr = v; }, ich, S, ball, dbg, get ctrl() { return ctrl; }, freiwurf: (n) => freiwurfStart(ctrl, n), deckung: () => deck(ctrl), meterStand: () => (wurfHalt ? (zeit - wurfHalt.t0) / WURF_ZEIT : -1), info: () => $('info').textContent + ' | ' + $('msg').textContent, passen: (an) => passen(ctrl, an), werfen: (note) => werfen(ctrl, note), beenden, spielEnde, KOERBE,
        tick: (dtEcht) => {
          dtEcht = Math.min(dtEcht, 0.05);
          if (zeitT > 0) { zeitT -= dtEcht; zeitF += (0.3 - zeitF) * Math.min(1, dtEcht * 14); } else zeitF += (1 - zeitF) * Math.min(1, dtEcht * 4);
          let dt = dtEcht * zeitF; zeit += dt;
          if (heissT > 0 && zustand === 'spiel') { heissT -= dt; if (heissT <= 0) { hud.classList.remove('b5-heiss'); serie = 0; } }
          if (heissT > 0 && (ball.halter ? ball.halter.team === 0 : ball.flug && ball.flug.von && ball.flug.von.team === 0)) for (let i = 0; i < 2; i++) fx.emit(ball.p.x + (Math.random() - 0.5) * 0.15, ball.p.y + 0.05, ball.p.z + (Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.4, 0.8 + Math.random(), (Math.random() - 0.5) * 0.4, Math.random() < 0.5 ? '#ffb703' : '#ff5d2a', 0.35, 0.14, -1, 0.6);
          fx.update(dtEcht, camera, leinwand ? leinwand.height : 800);
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          if (infoT > 0) { infoT -= dt; if (infoT <= 0) $('info').classList.remove('an'); }
          if (ctrl.ruf > 0) ctrl.ruf -= dt;
          if (fastbreak > 0) fastbreak -= dt;
          for (const x of S) { if (x.stun > 0) x.stun -= dt; if (x.moveT > 0) x.moveT -= dt; if (x.ctrlFoul > 0) x.ctrlFoul -= dt; }
          if (zustand === 'einwurf') { einwurfT -= dt; if (einwurfT <= 0) zustand = 'spiel'; }
          const spiel = zustand === 'spiel';
          if (spiel) {
            spieluhr = Math.max(0, spieluhr - dt); schlussphase();
            if (ball.halter && ball.halter.team === angriff || ball.zustand === 'flug' && ball.flug && ball.flug.art === 'pass') { uhr -= dt; if (uhr <= 0) { if (wurfHalt) { wurfHalt = null; $('meter').hidden = true; } ballwechsel('24 Sekunden um'); } }
            if (spieluhr <= 0 && !(ball.flug && ball.flug.art === 'wurf')) { spieluhr = 0; viertelEnde(); }
          }
          // Bewegung: gesteuerte Person mit Joystick, alle anderen mit KI
          const st = input.state, r = richtungAusEingabe(st.move.x, st.move.y);
          const darf = spiel || zustand === 'einwurf';
          for (const x of S) {
            let z = null;
            if (x === ctrl && !auto) {
              if (r && spiel) z = { x: x.p.x + r.x * 3, z: x.p.z + r.z * 3, tempo: (sprint && x.ausdauer > 0.05 ? 6.4 : 4.6) * Math.max(0.45, r.s) };
              bewege(x, z, dt, sprint); continue;
            }
            if (darf && zustand !== 'freiwurf') {
              if (ball.zustand === 'frei' && spiel) {
                const nah = teamVon(x.team).slice().sort((a, b) => dist(a.p, ball.p) - dist(b.p, ball.p));
                z = nah[0] === x || nah[1] === x ? kiRebound(x) : (x.team === angriff ? kiAngriff(x, dt) : kiAbwehr(x, dt));
              } else if (x.team === angriff) z = kiAngriff(x, dt); else z = kiAbwehr(x, dt);
              if (zustand === 'einwurf' && ball.halter === x) z = null;
            }
            bewege(x, z, dt, z && z.tempo > 5.5);
          }
          if (spiel) bloecke();
          trennen();
          steuerung.pos.x = ctrl.p.x; steuerung.pos.z = ctrl.p.z;   // Welt (Räume, Licht) folgt
          // Wurfanzeige
          if (wurfHalt) {
            const m = (zeit - wurfHalt.t0) / WURF_ZEIT;
            _sp.set(ctrl.p.x, 1.4 + ctrl.y, ctrl.p.z).project(camera);
            const mb = $('meter'); mb.style.left = Math.round((_sp.x * 0.5 + 0.5) * root.clientWidth + 34) + 'px'; mb.style.top = Math.round((-_sp.y * 0.5 + 0.5) * root.clientHeight - 75) + 'px'; mb.style.bottom = 'auto';
            $('fill').style.height = Math.min(100, m * 100) + '%'; $('fill').classList.toggle('ok', Math.abs(m - WURF_MITTE) <= wurfHalt.w);
            if (!wurfHalt.frei && m > 0.32 && ctrl.y === 0 && ctrl.vy === 0) springen(ctrl, 0.5);
            if (m > 1.25) loslassen();
          }
          ballTick(dt);
          for (const x of S) zeichne(x, dt);
          ballMesh.position.copy(ball.p); ballMesh.rotation.x += dt * 6;
          ballSchatten.position.set(ball.p.x, BODEN + 0.02, ball.p.z); ballSchatten.material.opacity = Math.max(0.08, 0.32 - (ball.p.y - BODEN) * 0.06);
          // Markierungen
          steuerMarke.position.set(ctrl.p.x, BODEN + 0.015, ctrl.p.z); steuerMarke.visible = !auto;
          passPfeil.visible = ball.halter === ctrl && spiel && !auto;
          if (passPfeil.visible) { const z = passZiel(ctrl); if (z) passPfeil.position.set(z.p.x, 2.45 + Math.sin(zeit * 5) * 0.06, z.p.z); else passPfeil.visible = false; }
          const bs = S.find((y) => y.block > 0 && y.team === 0); blockMarke.visible = !!bs; if (bs) blockMarke.position.set(bs.p.x, BODEN + 0.015, bs.p.z);
          $('spieluhr').textContent = uhrText(spieluhr); $('uhr').textContent = Math.max(0, Math.ceil(uhr)); $('uhr').classList.toggle('knapp', uhr < 5);
          $('wer').textContent = (ctrl === ich ? 'Du' : ctrl.name) + ' #' + ctrl.nr;
          $('kraft').style.width = Math.round(ctrl.ausdauer * 100) + '%'; $('kraft').classList.toggle('leer', ctrl.ausdauer < 0.3);
          knoepfe();
          kamera(dtEcht);
          if (schuettel > 0) { schuettel -= dtEcht; wucht.stoss(schuettel); }
          // Test/Zuschauen: die gesteuerte Person spielt selbst (auto)
          if (auto && spiel && ball.halter === ctrl && ctrl.team === 0) { /* läuft über die KI oben */ }
        },
      };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; } };
}
