// Annexe Junglinster – Straßenfußball 5 gegen 5 im Käfig auf dem Stade (Auftrag Dez. 2026: „ähnlich wie FIFA, 5 gegen 5“,
// danach „sowas wie Straßenfußball wäre super“). Banden statt Aus: der Ball prallt ab, kein Einwurf, keine Ecke.
// Neufassung 10.12.2026 („alle Spiele auf ein neues Niveau, Koop-Modus“):
// - Allein, zu zweit gegeneinander (Blau gegen Rot) oder zu zweit zusammen gegen Rot – am selben Gerät.
//   Zu zweit hat jede Seite einen eigenen Joystick und eigene Knöpfe; die Kamera bleibt die Fernsehkamera.
// - Schuss: Schuss halten = Kraft, Joystick = Ecke. Ein Ring im Tor zeigt, wohin es geht. Loslassen im grünen Bereich
//   = genau. Zu viel Kraft = hoch und ungenau. Bedrängt schießen = ungenauer. Lange Ecke gegen die Torhüterin lohnt sich.
// - Doppelpass: „Steil“ kurz nach einem Pass spielt den Ball sofort zurück in deinen Lauf.
// - Verteidigen: „Grätsche“ halten = stellen (du bleibst zwischen Ball und Tor), loslassen = Ball abnehmen.
//   Gut gestellt klappt es öfter, von hinten seltener. Wer mit Ball sprintet, legt ihn sich weiter vor – leichter zu stibitzen.
// - Mitspielende decken Gegenspielende, laufen sich frei und spielen Steilpässe. Torhüter stellen sich zur kurzen Ecke.
// - Nach jedem Tor: Wiederholung in Zeitlupe aus einer anderen Kamera (überspringbar). Kommentar-Zeile mit Namen.
// - Am Ende: Statistik (Schüsse, Pässe, Ballbesitz, Zweikämpfe, Tricks).
// Trick-Knopf: Richtung wählt den Trick – zur Seite = Übersteiger, zurück = 360er-Drehung, Gegner direkt vor dir =
// Tunnel, Gegner etwas weiter weg = Lupfer, frei = Kick-up. Tricks füllen die Style-Leiste; voll = Flow.
// Tasten allein: WASD laufen · E halten = Schuss · Q Pass · R Steil/Doppelpass · T Trick · Shift Sprint.
// Tasten zu zweit: Blau WASD · E Schuss · Q Pass · R Steil · T Trick · Shift links Sprint —
// Rot Pfeile · Enter Schuss · Shift rechts Pass · / Steil · . Trick · Strg rechts Sprint.
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { createPartikel } from './rennfx.js';

const G = 9.81, R = 0.11;
const XM = -86, X0 = -98, X1 = -74;               // Käfig: Banden bei x −98 und −74 (campus.js)
const ZA = -26, ZB = 10, ZM = (ZA + ZB) / 2;       // Torlinien (z): Blau greift das Tor bei ZA an
const PH = 3.66, LATTE = 2.44, ZIEL_TORE = 5, FLOW = 9;
// Grundpositionen (x relativ zur Mitte, z = 0 eigene Torlinie … 1 gegnerische Torlinie)
const AUFSTELLUNG = [[0, 0.03, 'tw'], [-5.5, 0.25, 'abw'], [5.5, 0.25, 'abw'], [-5, 0.62, 'st'], [5, 0.62, 'st']];
const NAMEN = [['Lou', 'Mila', 'Jo', 'Sam', 'Ayla'], ['Luca', 'Sara', 'Tom', 'Nina', 'Elias']];
const TRICKS = { tunnel: 'TUNNEL! 🔥', uebersteiger: 'Übersteiger', dreh: '360er-Drehung', lupfer: 'Lupfer', kickup: 'Kick-up' };
const TEAMNAME = ['Blau', 'Rot'];
const REPLAY = 3.4, ZEITLUPE = 0.45;               // Sekunden vor dem Tor, Tempo der Wiederholung
const GRUEN0 = 0.5, GRUEN1 = 0.8;                  // grüner Bereich im Kraftbalken

export function createFussball5({ scene, camera, steuerung, input, root, audio, holeTrikot, vib = () => {}, versteckeBall = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('f5_kick', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 140, t, 0.002, 0.08, 0.12, bus); h.burst(t, 0.04, 'bandpass', 700, 1, 0.06, bus); });
    audio.register('f5_pfiff', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 2600, t, 0.005, 0.4, 0.05, bus); h.tone('sine', 2780, t + 0.06, 0.005, 0.3, 0.04, bus); });
    audio.register('f5_bande', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.09, 'lowpass', 380, 1, 0.1, bus); h.tone('sine', 90, t, 0.002, 0.1, 0.08, bus); });
    audio.register('f5_trick', (ctx, bus) => { const t = ctx.currentTime; h.tone('triangle', 660, t, 0.004, 0.08, 0.05, bus); h.tone('triangle', 990, t + 0.07, 0.004, 0.1, 0.05, bus); });
    audio.register('f5_jubel', (ctx, bus) => { const t = ctx.currentTime; for (let i = 0; i < 4; i++) h.burst(t + i * 0.12, 0.5, 'bandpass', 700 + i * 150, 0.6, 0.05, bus); });
    audio.register('f5_zweikampf', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.06, 'lowpass', 600, 1, 0.08, bus); h.tone('sine', 110, t, 0.002, 0.06, 0.06, bus); });
  }
  const ton = (n) => { try { audio && audio.play(n); } catch (e) { /* kein Ton */ } };
  // Ball
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  { const g = cv.getContext('2d'); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#22252b';
    const fuenf = (x, y, r) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); };
    for (let i = 0; i < 6; i++) { fuenf(i * 43 + 12, 34, 13); fuenf(i * 43 + 33, 94, 13); } }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(R, 18, 12), new THREE.MeshLambertMaterial({ map: tex }));
  const ballSchatten = new THREE.Mesh(new THREE.CircleGeometry(R * 1.3, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }));
  ballSchatten.rotation.x = -Math.PI / 2;
  const markeMat = (farbe, o = 0.85) => new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: o, depthWrite: false });
  const marke = (farbe, r0 = 0.42, r1 = 0.54) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 28), markeMat(farbe)); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };
  const pfeil = (farbe, r = 0.16, l = 0.34) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, l, 12), markeMat(farbe, 0.95)); m.rotation.x = Math.PI; return m; };
  const steuerPfeile = [pfeil('#ffd166'), pfeil('#ffd166')], passPfeile = [pfeil('#7CFC9A', 0.13, 0.28), pfeil('#7CFC9A', 0.13, 0.28)];
  const zielRinge = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 28), markeMat('#ffd166', 0.95)); m.renderOrder = 3; return m; });
  const deckRinge = [0, 1].map(() => marke('#ffffff', 0.55, 0.66));

  let lauf = null;
  function spiel({ ichFigur = null, staerke = 1, leicht = false, ichName = 'Du', modus = 'allein', spielzeit = 240 } = {}) {
    if (lauf) return Promise.resolve(null);
    const zwei = modus === 'gegeneinander' || modus === 'zusammen';
    return new Promise(async (fertig) => {
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      const neu = (fig, team, rolle, i, opt = {}) => ({ fig, team, rolle, i, eigen: !!opt.eigen, name: opt.name || '', staerke: opt.staerke || 1, p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, sperre: 0, stun: 0, anim: '', marke: null });
      const S = [];
      for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) {
        const eigen = t === 0 && i === 3;   // deine Figur spielt links vorne
        const fig = eigen ? (ichFigur || steuerung.figur) : await holeTrikot(t, i);
        S.push(neu(fig, t, AUFSTELLUNG[i][2], i, { eigen, name: eigen ? ichName : NAMEN[t][i], staerke: t === 1 && modus !== 'gegeneinander' ? staerke * (leicht ? 0.75 : 1) : 1 }));
      }
      for (const x of S) {
        if (!x.eigen && x.fig) { scene.add(x.fig.group); x.fig.group.visible = true; }
        x.marke = marke(x.team === 0 ? '#4fa3ff' : '#ff6b6b', 0.4, 0.54); scene.add(x.marke);
      }
      const eigen = S.find((x) => x.eigen);
      // Steuernde: allein eine, zu zweit zwei (gegeneinander: je ein Team; zusammen: beide Blau)
      const C = [{ k: 0, team: 0, ich: eigen }];
      if (modus === 'gegeneinander') C.push({ k: 1, team: 1, ich: S[8] });
      if (modus === 'zusammen') C.push({ k: 1, team: 0, ich: S[4] });
      for (const c of C) Object.assign(c, { sprint: false, halt: null, decken: null, doppel: null, joy: { x: 0, y: 0, an: false } });
      const FARBEN = modus === 'gegeneinander' ? ['#5ab0ff', '#ff6b6b'] : modus === 'zusammen' ? ['#ffd166', '#7CFC9A'] : ['#ffd166'];
      C.forEach((c, k) => { steuerPfeile[k].material.color.set(FARBEN[k]); zielRinge[k].material.color.set(FARBEN[k]); scene.add(steuerPfeile[k], passPfeile[k], zielRinge[k], deckRinge[k]); });
      scene.add(ballMesh, ballSchatten); versteckeBall(true);
      steuerung.frei = false; steuerung.kameraAus = true; steuerung.fremd = true;
      const tor = (team) => (team === 0 ? ZA : ZB);           // Tor, auf das das Team schießt
      const eigenTor = (team) => (team === 0 ? ZB : ZA);
      const vor = (team) => (team === 0 ? -1 : 1);            // Richtung zum gegnerischen Tor (z)
      const steuer = (x) => { for (const c of C) if (c.ich === x) return c; return null; };
      const mensch = (x) => !!steuer(x);
      const teamMensch = (t) => C.some((c) => c.team === t);

      // ---------- Zustand ----------
      const stand = [0, 0], statistik = { tore: 0, vorlagen: 0, schuesse: 0, paraden: 0, ballgewinne: 0, tricks: 0 };
      const st = [0, 1].map(() => ({ schuesse: 0, aufsTor: 0, paesse: 0, paesseAn: 0, zweikampf: 0, tricks: 0, besitz: 0 }));
      const ball = { p: new THREE.Vector3(XM, R, ZM), v: new THREE.Vector3(), besitzer: null, letzter: null, vorletzter: null };
      let zustand = 'anstoss', pause = 1.6, zeit = 0, uhr = spielzeit, msgT = 0, komT = 0, ende = false;
      const stil = [0, 0], flow = [0, 0], letzterTrick = [-9, -9];

      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb f5' + (zwei ? ' f5-zwei' : '');
      const n0 = modus === 'gegeneinander' ? 'Blau' : 'Annexe Blau', n1 = modus === 'gegeneinander' ? 'Rot' : 'Annexe Rot';
      const seite = (k) => '<div class="f5-seite s' + k + '"><div class="f5-joy hud-interactive" data-joy="' + k + '"><span></span></div>' +
        '<div class="f5-kn"><button type="button" class="sb-k gross" data-c="' + k + '" data-a="schuss">Schuss</button><button type="button" class="sb-k" data-c="' + k + '" data-a="pass">Pass</button>' +
        '<button type="button" class="sb-k" data-c="' + k + '" data-a="sprint">Sprint</button><button type="button" class="sb-k" data-c="' + k + '" data-a="steil">Steil</button>' +
        '<button type="button" class="sb-k f5-trick" data-c="' + k + '" data-a="trick">Trick</button></div></div>';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>' + n0 + '</b><span data-t="wir">0</span></div><div class="sb-mitte"><i data-t="uhr">4:00</i><small>5 gegen 5</small></div><div class="sb-t die"><span data-t="die">0</span><b>' + n1 + '</b></div></div>' +
        '<div class="f5-kom" data-t="kom"></div><div class="sb-msg" data-t="msg"></div>' +
        '<div class="sb-meter f5-kraft" data-t="meter0" hidden><i class="gruen"></i><i class="fill"></i></div><div class="sb-meter f5-kraft" data-t="meter1" hidden><i class="gruen"></i><i class="fill"></i></div>' +
        '<div class="sb-tipp"><span class="pc" data-t="tipp-pc"></span><span class="touch" data-t="tipp-touch"></span></div>' +
        (zwei ? seite(0) + seite(1)
          : '<div class="sb-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-c="0" data-a="schuss">Schuss</button><button type="button" class="sb-k hud-interactive" data-c="0" data-a="pass">Pass</button><button type="button" class="sb-k hud-interactive" data-c="0" data-a="steil">Steil</button><button type="button" class="sb-k hud-interactive f5-trick" data-c="0" data-a="trick">Trick</button><button type="button" class="sb-k hud-interactive" data-c="0" data-a="sprint">Sprint</button></div>') +
        '<div class="f5-replay" data-t="replay" hidden><b>WIEDERHOLUNG</b><button type="button" class="hud-interactive" data-k="skip">Weiter ▸</button></div>' +
        '<div class="b5-ende" data-t="ende" hidden></div>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]'), K = (n) => hud.querySelector('[data-k="' + n + '"]');
      const B = (k, a) => hud.querySelector('[data-c="' + k + '"][data-a="' + a + '"]');
      if (zwei) { const s = hud.querySelectorAll('.f5-joy'); s[0].style.setProperty('--f', FARBEN[0]); s[1].style.setProperty('--f', FARBEN[1]); }
      const stilEl = document.createElement('div'); stilEl.className = 'f5-stil'; stilEl.innerHTML = '<b>STYLE</b><i><u></u></i><span></span>'; hud.querySelector('.sb-tafel').after(stilEl);
      const stilAnzeige = () => { stilEl.querySelector('u').style.width = Math.round(flow[0] > 0 ? flow[0] / FLOW * 100 : stil[0]) + '%'; stilEl.classList.toggle('flow', flow[0] > 0); stilEl.querySelector('span').textContent = flow[0] > 0 ? 'FLOW' : ''; hud.classList.toggle('flow', flow[0] > 0); };
      const msg = (t, farbe = '#fff', sek = 1.6) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const kom = (t) => { const m = $('kom'); m.textContent = t; m.classList.add('an'); komT = 3.2; };
      const tafel = () => { $('wir').textContent = stand[0]; $('die').textContent = stand[1]; };
      const farbeTeam = (t) => (t === 0 ? '#7CFC9A' : '#ffb4a2');
      const knopfModus = ['', ''];
      const knoepfe = () => {
        for (const c of C) {
          const abwehr = !!ball.besitzer && ball.besitzer.team !== c.team, modusK = abwehr ? 'abwehr' : 'angriff';
          if (modusK === knopfModus[c.k]) continue; knopfModus[c.k] = modusK;
          B(c.k, 'schuss').textContent = abwehr ? 'Grätsche' : 'Schuss';
          B(c.k, 'pass').textContent = abwehr ? 'Wechseln' : 'Pass';
          B(c.k, 'steil').hidden = abwehr; B(c.k, 'trick').hidden = abwehr;
        }
        if (zwei) {
          $('tipp-pc').innerHTML = 'Blau: <kbd>WASD</kbd> · <kbd>E</kbd> Schuss · <kbd>Q</kbd> Pass · <kbd>R</kbd> Steil · <kbd>T</kbd> Trick · <kbd>Shift</kbd> Sprint — ' + (modus === 'zusammen' ? 'Grün' : 'Rot') + ': Pfeile · <kbd>Enter</kbd> Schuss · <kbd>Shift</kbd> rechts Pass · <kbd>/</kbd> Steil · <kbd>.</kbd> Trick';
          $('tipp-touch').textContent = 'Jede Seite: Joystick laufen · Schuss halten = Kraft · Grätsche halten = stellen';
          return;
        }
        const abwehr = knopfModus[0] === 'abwehr';
        $('tipp-pc').innerHTML = abwehr ? '<kbd>WASD</kbd> laufen · <kbd>E</kbd> halten = stellen, loslassen = Ball abnehmen · <kbd>Q</kbd> Person wechseln · <kbd>Shift</kbd> Sprint'
          : '<kbd>WASD</kbd> laufen · <kbd>E</kbd> halten = Schuss (grün = genau) · <kbd>Q</kbd> Pass · <kbd>R</kbd> Steil (nach Pass: Doppelpass) · <kbd>T</kbd> Trick · <kbd>Shift</kbd> Sprint';
        $('tipp-touch').textContent = abwehr ? 'Grätsche halten = stellen, loslassen = Ball abnehmen · Wechseln' : 'Schuss halten: grün = genau · Steil nach Pass = Doppelpass · Trick + Richtung';
      };

      // ---------- Hilfen ----------
      const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
      const team = (t) => S.filter((x) => x.team === t);
      const feld = (t) => S.filter((x) => x.team === t && x.rolle !== 'tw');
      const gegnerNah = (x) => { let m = 1e9; for (const y of S) if (y.team !== x.team) m = Math.min(m, d2(x.p, y.p)); return m; };
      const torwart = (t) => S.find((x) => x.team === t && x.rolle === 'tw');
      const camZiel = new THREE.Vector3(XM, 0, ZM);
      const richtung = (mx, my) => {
        if (Math.hypot(mx, my) < 0.15) return null;
        const fx = camZiel.x - camera.position.x, fz = camZiel.z - camera.position.z, l = Math.hypot(fx, fz) || 1, vx = fx / l, vz = fz / l, rx = -vz, rz = vx;
        const dx = vx * my + rx * mx, dz = vz * my + rz * mx, ll = Math.hypot(dx, dz) || 1;
        return { x: dx / ll, z: dz / ll, s: Math.min(1, Math.hypot(mx, my)) };
      };
      // Bewegung je Steuernder: allein die normale Eingabe (Joystick/WASD), zu zweit eigene Joysticks und Tasten
      const gehalten = new Set();
      const TASTEN = zwei
        ? [{ schuss: ['KeyE', 'Space'], pass: ['KeyQ', 'KeyF'], steil: ['KeyR'], trick: ['KeyT'], sprint: ['ShiftLeft'], l: ['KeyA'], r: ['KeyD'], o: ['KeyW'], u: ['KeyS'] },
          { schuss: ['Enter', 'NumpadEnter', 'KeyL'], pass: ['ShiftRight', 'KeyK'], steil: ['Slash', 'KeyJ'], trick: ['Period', 'KeyU'], sprint: ['ControlRight', 'KeyH'], l: ['ArrowLeft'], r: ['ArrowRight'], o: ['ArrowUp'], u: ['ArrowDown'] }]
        : [{ schuss: ['KeyE', 'Space'], pass: ['KeyQ', 'KeyF'], steil: ['KeyR'], trick: ['KeyT'], sprint: ['ShiftLeft', 'ShiftRight'] }];
      const bewegung = (c) => {
        if (!zwei) return input.state.move;
        if (c.joy.an) return c.joy;
        const T = TASTEN[c.k], hat = (l) => l.some((k) => gehalten.has(k));
        let x = (hat(T.r) ? 1 : 0) - (hat(T.l) ? 1 : 0), y = (hat(T.o) ? 1 : 0) - (hat(T.u) ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
        return { x, y };
      };
      const richtungVon = (c) => { const m = bewegung(c); return richtung(m.x, m.y); };
      // Abstand der nächsten Gegnerin / des nächsten Gegners zur Passbahn a → b
      const spurFrei = (a, b, t) => {
        const dx = b.x - a.x, dz = b.z - a.z, ll = dx * dx + dz * dz || 1; let m = 1e9;
        for (const y of S) { if (y.team === t) continue; const u = Math.max(0, Math.min(1, ((y.p.x - a.x) * dx + (y.p.z - a.z) * dz) / ll)); m = Math.min(m, Math.hypot(a.x + dx * u - y.p.x, a.z + dz * u - y.p.z)); }
        return m;
      };
      const frei = (punkt, t) => { let m = 1e9; for (const y of S) if (y.team !== t) m = Math.min(m, d2(punkt, y.p)); return m; };
      const passZiel = (von) => {
        const m = team(von.team).filter((y) => y !== von && y.rolle !== 'tw'); if (!m.length) return null;
        const c = steuer(von), r = c ? richtungVon(c) : null;
        if (r) { let best = null, bw = -2; for (const y of m) { const dx = y.p.x - von.p.x, dz = y.p.z - von.p.z, l = Math.hypot(dx, dz) || 1, w = (dx * r.x + dz * r.z) / l - l * 0.006; if (w > bw) { bw = w; best = y; } } if (bw > 0.35) return best; }
        // frei, freie Passbahn und eher nach vorn
        const wert = (y) => Math.min(4, gegnerNah(y)) + Math.min(3, spurFrei(von.p, y.p, von.team)) * 1.3 + (y.p.z - von.p.z) * vor(von.team) * 0.2;
        return m.slice().sort((a, b) => wert(b) - wert(a))[0];
      };
      // Wer übernimmt die Steuerung, wenn eine Person den Ball bekommt?
      const uebernehmen = (x, vonWem = null) => {
        if (x.rolle === 'tw' || mensch(x)) return;
        const kand = C.filter((c) => c.team === x.team); if (!kand.length) return;
        let c = vonWem ? steuer(vonWem) : null;
        if (!c || c.team !== x.team) c = kand.slice().sort((a, b) => d2(a.ich.p, x.p) - d2(b.ich.p, x.p))[0];
        c.ich = x; c.decken = null;
      };

      // ---------- Ballaktionen ----------
      const schiessen = (x, ziel, tempo, hoch = 0) => {
        const dx = ziel.x - ball.p.x, dz = ziel.z - ball.p.z, l = Math.hypot(dx, dz) || 1;
        ball.v.set(dx / l * tempo, hoch, dz / l * tempo); ball.p.y = Math.max(ball.p.y, R + 0.02);
        ball.vorletzter = ball.letzter; ball.letzter = x; ball.besitzer = null; x.sperre = 0.35; ton('f5_kick'); if (tempo > 13) wucht.treffer(ball.p, Math.min(0.5, 0.3 + (tempo - 13) * 0.02), { farbe: '#fff3cf', n: 8 });
        if (x.fig) x.fig.spiele('Kick_Right', { einmal: true }); x.anim = 'kick'; x.kickT = 0.45;
        ball.schuss = false; ball.passAn = null; ball.passVon = null; ball.passZiel = null;
      };
      const passen = (x, an) => {
        if (ball.besitzer !== x || !an) return;
        const z = { x: an.p.x + an.v.x * 0.55, z: an.p.z + an.v.z * 0.55 }, l = d2(ball.p, z);
        schiessen(x, z, Math.max(9, Math.min(21, l * 1.35 + 5)), l > 18 ? 3.2 : 0.4);
        ball.passVon = x; ball.passAn = an; ball.passZiel = z; st[x.team].paesse++;
        const c = steuer(x);
        if (c) { c.doppel = { von: x, an, t: zeit }; if (!mensch(an)) c.ich = an; }   // Steuerung geht mit (wie bei FIFA)
      };
      // Steilpass: in den freien Raum vor die Person. Kurz nach einem eigenen Pass: Doppelpass zurück in den Lauf.
      const steilpass = (c) => {
        if ((zustand !== 'spiel' && zustand !== 'neustart') || ball.besitzer !== c.ich) return;
        const von = c.doppel && zeit - c.doppel.t < 2.2 && c.doppel.an === c.ich && c.doppel.von !== c.ich ? c.doppel.von : null;
        const an = von || passZiel(c.ich); if (!an) return;
        const lead = von ? 6 : 7, vz = vor(c.team);
        const z = { x: Math.max(X0 + 1.5, Math.min(X1 - 1.5, an.p.x + an.v.x * 0.3 + (XM - an.p.x) * 0.15)), z: Math.max(ZA + 1.5, Math.min(ZB - 1.5, an.p.z + vz * lead)) };
        const x = c.ich;
        schiessen(x, z, Math.max(11, Math.min(22, d2(ball.p, z) * 1.3 + 6)), 0.4);
        ball.passVon = x; ball.passAn = an; ball.passZiel = z; st[c.team].paesse++;
        if (!mensch(an)) c.ich = an; c.doppel = von ? null : { von: x, an, t: zeit };
        an.laufVor = zeit + 1.4;
        if (von) { msg('Doppelpass!', '#7CFC9A', 0.9); kom(x.name + ' spielt Doppelpass mit ' + an.name); stilDazu(c.team, 10); }
        else msg('Steilpass!', '#cfe8ff', 0.8);
      };
      // Torschuss: Kraft k (0..1), Ziel zielX (quer im Tor), Güte aus Kraft und Bedrängnis
      const schuss = (x, kraft, zielX) => {
        if (ball.besitzer !== x) return;
        const gruen = kraft >= GRUEN0 && kraft <= GRUEN1, zuViel = kraft > 0.88, gn = gegnerNah(x);
        const genau = mensch(x) ? 1 : 0.8 + x.staerke * 0.1, bedraengt = gn < 1.2 ? 1.6 : gn < 2 ? 1.25 : 1;
        const streu = (zuViel ? 1.7 : gruen ? 0.3 : 0.8) * bedraengt / genau;
        const z = { x: zielX + (Math.random() - 0.5) * streu * 2, z: tor(x.team) };
        schiessen(x, z, 13 + kraft * 15, 1.4 + kraft * 3.6 + (zuViel ? 2.2 : 0) + (Math.random() - 0.5) * (gruen ? 0.4 : 1.2));
        if (x.eigen) statistik.schuesse++;
        st[x.team].schuesse++; ball.schuss = true; ball.schuetze = x; ball.zaehlen = true;
        kom('Schuss von ' + x.name + (gruen && mensch(x) ? ' – sauber getroffen' : ''));
        if (mensch(x)) { if (zuViel) msg('Zu viel Kraft!', '#ffd166', 0.7); else if (gruen) msg('Genau getroffen', '#7CFC9A', 0.7); }
      };
      const grätsche = (x, gestellt = 0) => {
        const b = ball.besitzer; if (!b || b.team === x.team || x.stun > 0) return false;
        if (d2(x.p, b.p) > 1.35) { if (mensch(x)) msg('Zu weit weg', '#ffd166', 0.6); x.stun = 0.4; return false; }
        let c = mensch(x) ? 0.48 : 0.35 * x.staerke;
        c += Math.min(0.22, gestellt * 0.3);   // vorher gut gestellt = besser getimt
        const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), dx = x.p.x - b.p.x, dz = x.p.z - b.p.z, l = Math.hypot(dx, dz) || 1, vorn = (dx * fx + dz * fz) / l;
        if (vorn < -0.3) c -= 0.2;              // von hinten: schwer
        const bs = steuer(b); if (bs && bs.sprint) c += 0.12;   // wer sprintet, hat den Ball weiter weg
        if (b.trickCd > 0.2) c -= 0.12;         // gerade getrickst
        ton('f5_zweikampf'); wucht.staub(ball.p, 0.35, '#cfe0b8');
        if (Math.random() < c) {
          ball.besitzer = null; ball.v.set((x.p.x - b.p.x) * 2 + (Math.random() - 0.5) * 2, 0.5, (x.p.z - b.p.z) * 2 + (Math.random() - 0.5) * 2); b.sperre = 0.6; b.stun = 0.4;
          st[x.team].zweikampf++; if (x.eigen) statistik.ballgewinne++;
          if (mensch(x) || (teamMensch(x.team) && !teamMensch(b.team))) msg('Ball erobert!', farbeTeam(x.team === 0 || modus === 'gegeneinander' ? 0 : 1), 0.9);
          kom(x.name + ' gewinnt den Zweikampf');
          uebernehmen(x);
          return true;
        }
        x.stun = 0.7; if (mensch(x)) msg('Daneben – kurz warten', '#ffd166', 0.7); return false;
      };
      // ---------- Tricks und Style (Straßenfußball) ----------
      const bandeTon = (v) => { if (Math.abs(v) > 3) ton('f5_bande'); if (Math.abs(v) > 7) wucht.treffer(ball.p, 0.3, { farbe: '#dfe9f5', n: 7 }); };
      const feldPunkt = (x, z) => ({ x: Math.max(X0 + 0.6, Math.min(X1 - 0.6, x)), z: Math.max(ZA + 0.8, Math.min(ZB - 0.8, z)) });
      const stilDazu = (t, n) => {
        if (flow[t] > 0) return;
        stil[t] = Math.min(100, stil[t] + n);
        if (stil[t] >= 100) { stil[t] = 0; flow[t] = FLOW; msg(t === 0 ? '🔥 FLOW! Ein paar Sekunden läuft alles leichter' : 'Rot ist im Flow 🔥', t === 0 ? '#ffb347' : '#ffb4a2', 1.8); ton('f5_jubel'); vib(25); }
        stilAnzeige();
      };
      const ausspielen = (y, sek) => { y.stun = Math.max(y.stun, sek); if (y.fig && y.rolle !== 'tw') { y.fig.spiele('HitRecieve', { einmal: true }); y.kickT = Math.min(0.6, sek); y.anim = 'ausgespielt'; } };
      const vorne = (x) => {   // nächste Gegnerin / nächster Gegner vor x (in Blickrichtung)
        const fx = Math.sin(x.yaw), fz = Math.cos(x.yaw); let y = null, d = 9;
        for (const g of S) { if (g.team === x.team) continue; const dx = g.p.x - x.p.x, dz = g.p.z - x.p.z, l = Math.hypot(dx, dz); if (l < d && (dx * fx + dz * fz) / (l || 1) > 0.35) { d = l; y = g; } }
        return { y, d };
      };
      const trick = (x) => {
        if (ball.besitzer !== x || (x.trickCd || 0) > 0 || zustand !== 'spiel' || x.rolle === 'tw') return null;
        const c = steuer(x), eigenT = !!c, r = c ? richtungVon(c) : null;
        const fx = Math.sin(x.yaw), fz = Math.cos(x.yaw), v = vorne(x), bonus = flow[x.team] > 0 ? 0.15 : 0;
        let art;
        const vorwaerts = () => (v.y && v.d < 1.9 ? 'tunnel' : v.y && v.d < 4 ? 'lupfer' : 'kickup');
        if (r) { const vw = r.x * fx + r.z * fz; art = vw < -0.45 ? 'dreh' : Math.abs(vw) < 0.6 ? 'uebersteiger' : vorwaerts(); } else art = vorwaerts();
        if (!eigenT && art === 'kickup') art = 'uebersteiger';
        x.trickCd = 0.55; letzterTrick[x.team] = zeit; ton('f5_trick'); st[x.team].tricks++; if (x.eigen) statistik.tricks++;
        const zeige = (t) => { msg(teamMensch(x.team) && modus !== 'gegeneinander' ? t : TEAMNAME[x.team] + ': ' + t, x.team === 0 ? (art === 'tunnel' ? '#7CFC9A' : '#cfe8ff') : '#ffb4a2', 0.9); kom(x.name + ': ' + t); };
        if (art === 'tunnel') {
          const y = v.y;
          if (Math.random() > (eigenT ? 0.72 : 0.45 * x.staerke) + bonus + (y.stun > 0 ? 0.2 : 0)) {   // hängen geblieben
            ball.besitzer = y; ball.letzter = y; x.stun = 0.5; x.sperre = 0.5; st[y.team].zweikampf++;
            uebernehmen(y);
            msg(eigenT ? 'Hängen geblieben' : 'Tunnel abgewehrt!', eigenT ? '#ffd166' : '#7CFC9A', 0.8); return 'fehl';
          }
          const z = feldPunkt(y.p.x + fx * 1.7, y.p.z + fz * 1.7);
          ball.besitzer = null; ball.p.y = R; ball.v.set((z.x - ball.p.x) * 3.2, 0, (z.z - ball.p.z) * 3.2); ball.letzter = x;
          ausspielen(y, 1.0); y.sperre = 1.0; x.sperre = 0.15; ball.passAn = x; ball.passZiel = z; ball.passVon = null;
          zeige(TRICKS.tunnel); stilDazu(x.team, 34); vib(20); return art;
        }
        if (art === 'uebersteiger' || art === 'dreh') {
          let sx = Math.random() < 0.5 ? -1 : 1;
          if (r && art === 'uebersteiger') sx = (r.x * fz - r.z * fx) >= 0 ? 1 : -1;
          x.dash = { x: fz * sx * (art === 'dreh' ? 0.7 : 1), z: -fx * sx * (art === 'dreh' ? 0.7 : 1), t: art === 'dreh' ? 0.3 : 0.26 };
          if (art === 'dreh') x.drehT = 0.5;
          for (const y of S) if (y.team !== x.team && y.rolle !== 'tw' && d2(y.p, x.p) < (art === 'dreh' ? 2.0 : 2.6) && Math.random() < (eigenT ? 0.85 : 0.6) + bonus) ausspielen(y, 0.75);
          zeige(TRICKS[art]); stilDazu(x.team, 16); return art;
        }
        if (art === 'lupfer') {
          const weit = Math.max(3.6, v.d + 2.2), z = feldPunkt(x.p.x + fx * weit, x.p.z + fz * weit), T = 0.8;
          ball.besitzer = null; ball.p.y = R + 0.05; ball.v.set((z.x - ball.p.x) / T, G * T / 2, (z.z - ball.p.z) / T); ball.letzter = x;
          if (v.y) { v.y.sperre = 0.9; if (Math.random() < 0.8 + bonus) ausspielen(v.y, 0.5); }
          x.sperre = 0.3; ball.passAn = x; ball.passZiel = z; ball.passVon = null;
          if (x.fig) x.fig.spiele('Kick_Right', { einmal: true }); x.kickT = 0.4; x.anim = 'kick';
          zeige(TRICKS.lupfer); stilDazu(x.team, 22); return art;
        }
        // Kick-up: Ball tanzt am Fuß (zählt nur alle zwei Sekunden richtig)
        x.jongl = 0.9; zeige(TRICKS.kickup); stilDazu(x.team, zeit - (x.letzterKickup || -9) > 2 ? 7 : 2); x.letzterKickup = zeit;
        return art;
      };
      const wechseln = (c) => {
        const kand = feld(c.team).filter((y) => y === c.ich || !mensch(y)).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p));
        const n = kand[0] === c.ich ? kand[1] : kand[0]; if (n) { c.ich = n; c.decken = null; }
      };

      // ---------- Ablauf ----------
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });   // in Spielzeit
      const aufstellen = (anstossTeam) => {
        zustand = 'anstoss'; pause = 1.4; ball.p.set(XM, R, ZM); ball.v.set(0, 0, 0); ball.besitzer = null; ball.schuss = false; ball.passAn = null; ball.passZiel = null;
        for (const x of S) {
          const a = AUFSTELLUNG[x.i], tz = eigenTor(x.team), z = tz + (tor(x.team) - tz) * a[1] * 0.92;
          x.p.set(XM + a[0] * (x.team === 0 ? 1 : -1), 0, Math.max(ZA + 0.5, Math.min(ZB - 0.5, z))); x.v.set(0, 0, 0); x.yaw = x.team === 0 ? Math.PI : 0; x.stun = 0; x.sperre = 0; x.dive = null; x.laufVor = 0;
          if (x.team === 0) x.p.z = Math.max(x.p.z, ZM + 0.6); else x.p.z = Math.min(x.p.z, ZM - 0.6);   // nicht in die gegnerische Hälfte
        }
        const s0 = feld(anstossTeam).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p))[0];
        s0.p.set(XM + 0.1, 0, ZM + vor(anstossTeam) * -0.5); ball.besitzer = s0; ball.letzter = s0;
        uebernehmen(s0);
        for (const c of C) { c.halt = null; c.decken = null; c.doppel = null; }
        msg(modus === 'gegeneinander' ? 'Anstoß ' + TEAMNAME[anstossTeam] : anstossTeam === 0 ? 'Anstoß – ihr habt den Ball' : 'Anstoß Rot', '#fff', 1.2); ton('f5_pfiff');
      };
      let weiterNachTor = null;
      const fx = createPartikel(scene, 300), leinwand = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      let schuettel = 0;
      const KONF = ['#ff4d6d', '#ffd166', '#69db7c', '#4dabf7', '#b197fc', '#ffffff'];
      const torGefallen = (teamNr) => {
        { const p = ball.p; for (let i = 0; i < 90; i++) { const w = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 4; fx.emit(p.x, Math.max(0.4, p.y) + 0.3, p.z, Math.cos(w) * v, 3 + Math.random() * 4, Math.sin(w) * v, KONF[i % 6], 1.3 + Math.random() * 0.8, 0.08, 3.2); } wucht.treffer(p, 1, { farbe: teamNr === 0 ? '#ffe08a' : '#ff9d8a', gross: 1.8, n: 24 }); if (teamNr === 0 || modus === 'gegeneinander') wucht.glanz(teamNr === 0 ? '#7fc4ff' : '#ff8a8a'); }
        stand[teamNr]++; tafel(); ton('f5_jubel'); vib(30);
        const schuetze = ball.letzter && ball.letzter.team === teamNr ? ball.letzter : null;
        const vorlage = ball.vorletzter && ball.vorletzter.team === teamNr && ball.vorletzter !== schuetze ? ball.vorletzter : null;
        if (teamNr === 0 && schuetze && schuetze.eigen) statistik.tore++;
        if (teamNr === 0 && vorlage && vorlage.eigen) statistik.vorlagen++;
        if (ball.zaehlen) { st[teamNr].aufsTor++; ball.zaehlen = false; }
        const style = zeit - letzterTrick[teamNr] < 5;
        const wer = !schuetze ? 'Eigentor! ' + TEAMNAME[teamNr] + ' trifft' : schuetze.eigen && modus === 'allein' ? 'Du triffst!' : schuetze.name + ' trifft für ' + TEAMNAME[teamNr];
        msg('⚽ TOR! ' + wer + '  ' + stand[0] + ':' + stand[1] + (style ? ' · Style-Tor!' : ''), farbeTeam(teamNr), 2.2);
        kom('Tor für ' + TEAMNAME[teamNr] + (schuetze ? ': ' + schuetze.name : '') + (vorlage ? ' · Vorlage ' + vorlage.name : ''));
        if (style) stilDazu(teamNr, 20);
        for (const x of team(teamNr)) if (x.fig && !x.eigen) x.fig.spiele('Jubeln', { einmal: true });
        if (eigen.fig && eigen.team === teamNr && schuetze === eigen) eigen.fig.spiele('Jubeln', { einmal: true });
        zustand = 'tor'; ball.schuss = false;
        const schluss = stand[teamNr] >= ZIEL_TORE;   // wer zuerst fünf Tore hat, gewinnt
        if (schluss) ende = true;
        weiterNachTor = () => { if (schluss) abpfiff(); else aufstellen(1 - teamNr); };
        nach(1.3, () => { if (!replayStart(teamNr)) weiterNachTor(); });
      };

      // ---------- Wiederholung (Zeitlupe, andere Kamera) ----------
      const rec = [];
      const aufnehmen = () => {
        const P = S.map((x) => { const g = x.fig ? x.fig.group : null; return g ? [g.position.x, g.position.y, g.position.z, g.rotation.x, g.rotation.y, g.rotation.z, x.anim] : null; });
        rec.push({ t: zeit, b: [ball.p.x, ball.p.y, ball.p.z, ballMesh.rotation.x], P });
        while (rec.length && rec[0].t < zeit - (REPLAY + 1.6)) rec.shift();
      };
      let rp = null;
      const replayStart = (teamNr) => {
        if (rec.length < 30) return false;
        const t1 = rec[rec.length - 1].t;
        rp = { t: Math.max(rec[0].t, t1 - REPLAY - 1.1), t1, i: 0, team: teamNr, frames: rec.slice(), anim: S.map(() => '') };
        fx.leeren(); zustand = 'replay'; $('replay').hidden = false; hud.classList.add('f5-wh');
        for (const c of C) { steuerPfeile[c.k].visible = false; passPfeile[c.k].visible = false; zielRinge[c.k].visible = false; deckRinge[c.k].visible = false; }
        return true;
      };
      const replayEnde = () => {
        if (!rp) return; rp = null; $('replay').hidden = true; hud.classList.remove('f5-wh');
        for (const x of S) x.anim = '';
        if (weiterNachTor) { const w = weiterNachTor; weiterNachTor = null; w(); }
      };
      const _rb = new THREE.Vector3();
      const replayTick = (dtEcht) => {
        rp.t += dtEcht * ZEITLUPE;
        const F = rp.frames; while (rp.i < F.length - 2 && F[rp.i + 1].t <= rp.t) rp.i++;
        const a = F[rp.i], b = F[Math.min(F.length - 1, rp.i + 1)], u = b.t > a.t ? Math.max(0, Math.min(1, (rp.t - a.t) / (b.t - a.t))) : 0;
        const L = (i, A, Bb) => A[i] + (Bb[i] - A[i]) * u;
        S.forEach((x, j) => {
          const pa = a.P[j], pb = b.P[j]; if (!pa || !x.fig) return;
          x.fig.group.position.set(L(0, pa, pb), L(1, pa, pb), L(2, pa, pb)); x.fig.group.rotation.set(L(3, pa, pb), pa[4] + Math.atan2(Math.sin(pb[4] - pa[4]), Math.cos(pb[4] - pa[4])) * u, L(5, pa, pb));
          const an = pa[6];
          if (an !== rp.anim[j]) { rp.anim[j] = an; if (an === 'kick') x.fig.spiele('Kick_Right', { einmal: true }); else if (an === 'ausgespielt') x.fig.spiele('HitRecieve', { einmal: true }); else if (an) x.fig.spiele(an, an === 'Run' ? { tempo: 0.6 } : {}); }
          if (!x.eigen && x.fig.update) x.fig.update(dtEcht * ZEITLUPE);
          if (x.eigen) { steuerung.pos.x = x.fig.group.position.x; steuerung.pos.z = x.fig.group.position.z; }
          x.marke.position.set(x.fig.group.position.x, 0.09, x.fig.group.position.z);
        });
        ballMesh.position.set(L(0, a.b, b.b), L(1, a.b, b.b), L(2, a.b, b.b)); ballMesh.rotation.x = a.b[3];
        ballSchatten.position.set(ballMesh.position.x, 0.085, ballMesh.position.z);
        // Kamera: tief, von der anderen Seite, hinter dem Angriff
        const d = vor(rp.team); _rb.copy(ballMesh.position);
        _cp.set(Math.max(X0 + 1.2, _rb.x - 7.5), 2.6, Math.max(ZA - 1, Math.min(ZB + 1, _rb.z - d * 6.5)));
        camera.position.lerp(_cp, Math.min(1, dtEcht * 2.5)); _ct.set(_rb.x, 0.9, _rb.z); camZiel.lerp(_ct, Math.min(1, dtEcht * 4)); camera.lookAt(camZiel);
        if (rp.t >= rp.t1) replayEnde();
      };

      // ---------- KI ----------
      // Deckung: freie Verteidigende nehmen je eine Gegenspielerin / einen Gegenspieler (nicht die Person am Ball)
      let deckung = new Map();
      const deckungRechnen = () => {
        deckung = new Map();
        for (const t of [0, 1]) {
          const hatBall = ball.besitzer && ball.besitzer.team === t; if (hatBall) continue;
          const jaeger = new Set(feld(t).filter((y) => !mensch(y)).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p)).slice(0, 1));
          const freie = feld(t).filter((y) => !mensch(y) && !jaeger.has(y));
          const ziele = feld(1 - t).filter((y) => y !== ball.besitzer);
          for (const y of freie) {
            let best = null, bd = 1e9;
            for (const g of ziele) { const d = d2(y.p, g.p) + Math.abs(g.p.z - eigenTor(t)) * 0.15; if (d < bd) { bd = d; best = g; } }
            if (best) { deckung.set(y, best); ziele.splice(ziele.indexOf(best), 1); }
          }
        }
      };
      const zielFuer = (x, dt) => {
        const hatBall = ball.besitzer === x, meinTeamHat = ball.besitzer && ball.besitzer.team === x.team, freiBall = !ball.besitzer;
        const v = vor(x.team), tz = tor(x.team), et = eigenTor(x.team);
        if (x.rolle === 'tw') {
          // Torwart: auf der Linie zwischen Ball und Tormitte (zur kurzen Ecke hin), kommt raus, wenn der Ball nah und frei ist
          if (hatBall) { x.halt = (x.halt || 0) + dt; if (x.halt > 1.0) { const z = passZiel(x); if (z) { passen(x, z); x.halt = 0; } } return { x: x.p.x, z: x.p.z, tempo: 0 }; }
          x.halt = 0;
          const nah = d2(ball.p, { x: XM, z: et }) < 6 && freiBall && ball.p.y < 1.2;
          if (nah) return { x: ball.p.x, z: ball.p.z, tempo: 5.5 };
          const fx = Math.max(-PH + 0.4, Math.min(PH - 0.4, (ball.p.x - XM) * 0.35));
          return { x: XM + fx, z: et + v * 0.6, tempo: 5 };
        }
        if (hatBall) {
          x.halt = (x.halt || 0) + dt;
          const zuTor = Math.abs(x.p.z - tz), gn = gegnerNah(x), winkel = Math.abs(x.p.x - XM);
          if (gn < 2.0 && x.halt > 0.25 && Math.random() < dt * 0.9 && trick(x)) return null;   // Straßenfußball: auch die KI trickst
          // Schuss: je näher und je freier, desto eher; zur langen Ecke (weg von der Torhüterin)
          const lust = zuTor < 7 ? 3 : zuTor < 11 ? (gn > 2 ? 2.2 : 1) : zuTor < 15 && gn > 2.6 && winkel < 6 ? 0.9 : 0;
          if (lust && Math.random() < dt * lust) {
            const tw = torwart(1 - x.team), seite = tw && tw.p.x > XM + 0.2 ? -1 : tw && tw.p.x < XM - 0.2 ? 1 : (Math.random() < 0.5 ? -1 : 1);
            const k = GRUEN0 + Math.random() * (GRUEN1 - GRUEN0 + 0.12);
            schuss(x, k, XM + seite * (1.4 + Math.random() * 1.6)); return null;
          }
          // Steilpass in den Lauf einer freien Person vorn
          if (x.halt > 0.4 && Math.random() < dt * 1.2) {
            const vorn = feld(x.team).filter((y) => y !== x && (y.p.z - x.p.z) * v > 2).map((y) => ({ y, frei: frei({ x: y.p.x, z: y.p.z + v * 5 }, x.team) })).sort((a, b) => b.frei - a.frei)[0];
            if (vorn && vorn.frei > 3.2) {
              const z = feldPunkt(vorn.y.p.x + (XM - vorn.y.p.x) * 0.15, vorn.y.p.z + v * 6);
              schiessen(x, z, Math.max(11, Math.min(21, d2(ball.p, z) * 1.3 + 6)), 0.4); ball.passVon = x; ball.passAn = vorn.y; ball.passZiel = z; st[x.team].paesse++; vorn.y.laufVor = zeit + 1.4;
              return null;
            }
          }
          if (gn < 2.2 && x.halt > 0.35 && Math.random() < dt * 3) { const z = passZiel(x); if (z) { passen(x, z); return null; } }
          if (x.halt > 2.8 && Math.random() < dt * 1.5) { const z = passZiel(x); if (z) { passen(x, z); return null; } }
          // dribbeln: Richtung Tor, am nächsten Gegner vorbei
          let sx = (XM - x.p.x) * 0.06, sz = v;
          for (const y of S) if (y.team !== x.team && d2(y.p, x.p) < 3) { sx += (x.p.x - y.p.x) * 0.35; }
          const l = Math.hypot(sx, sz) || 1;
          return { x: x.p.x + sx / l * 4, z: x.p.z + sz / l * 4, tempo: 4.6 + x.staerke * 0.4 };
        }
        // Lauf in die Tiefe nach Pass/Doppelpass
        if (x.laufVor > zeit && meinTeamHat) return { x: x.p.x + (XM - x.p.x) * 0.1, z: Math.max(ZA + 1.5, Math.min(ZB - 1.5, x.p.z + v * 5)), tempo: 6 };
        // Ball frei oder beim Gegner: die Nächsten jagen ihn
        const jaeger = feld(x.team).filter((y) => !mensch(y)).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p));
        if (!meinTeamHat && (jaeger[0] === x || (freiBall && jaeger[1] === x && !teamMensch(x.team)))) {
          if (ball.besitzer && d2(x.p, ball.besitzer.p) < 1.15 && Math.random() < dt * 0.9 * x.staerke) grätsche(x);
          const vz = ball.besitzer ? ball.besitzer.v : ball.v;
          return { x: ball.p.x + vz.x * 0.25, z: ball.p.z + vz.z * 0.25, tempo: 5.6 * (0.85 + x.staerke * 0.15) };
        }
        // Decken: zwischen Gegenspielerin und eigenem Tor, wenn sie gefährlich nah ist
        const g = deckung.get(x);
        if (g && Math.abs(g.p.z - et) < 20) {
          const dx = XM - g.p.x, dz = et - g.p.z, l = Math.hypot(dx, dz) || 1;
          return { x: g.p.x + dx / l * 1.5, z: g.p.z + dz / l * 1.5, tempo: 5 };
        }
        // Position halten: Aufstellung, mit dem Ball verschoben; vorne frei laufen
        const a = AUFSTELLUNG[x.i], seiteS = x.team === 0 ? 1 : -1;
        let z = et + (tz - et) * a[1] + (ball.p.z - ZM) * 0.55;
        if (meinTeamHat && x.rolle === 'st') z += v * 4;        // Stürmer laufen sich vorne frei
        if (!meinTeamHat && x.rolle === 'abw') z -= v * 2.5;    // Abwehr fällt zurück
        let xx = XM + a[0] * seiteS * 1.15 + (ball.p.x - XM) * 0.3;
        if (meinTeamHat) { x.frei = x.frei && x.frei.t > zeit ? x.frei : { t: zeit + 2 + Math.random() * 2, dx: (Math.random() - 0.5) * 6, dz: (Math.random() - 0.3) * 4 * v }; xx += x.frei.dx; z += x.frei.dz; }
        return { x: Math.max(X0 + 1, Math.min(X1 - 1, xx)), z: Math.max(ZA + 1, Math.min(ZB - 1, z)), tempo: 4.4 };
      };

      // ---------- Bewegung ----------
      const bewege = (x, ziel, dt) => {
        let wx = 0, wz = 0;
        if (ziel) { const dx = ziel.x - x.p.x, dz = ziel.z - x.p.z, d = Math.hypot(dx, dz); if (d > 0.1) { const t = Math.min(ziel.tempo * (flow[x.team] > 0 ? 1.15 : 1), d * 3); wx = dx / d * t; wz = dz / d * t; } }
        if (x.stun > 0) { wx *= 0.2; wz *= 0.2; }
        if (ball.besitzer === x) { wx *= 0.92; wz *= 0.92; }
        const c = steuer(x);
        if (c && c.halt) { wx *= 0.35; wz *= 0.35; }
        let a = Math.min(1, dt * (c ? 9 : 6));
        if (x.dash && x.dash.t > 0) { x.dash.t -= dt; wx = x.dash.x * 7.5; wz = x.dash.z * 7.5; a = 1; }   // Übersteiger: schneller Schritt zur Seite
        x.v.x += (wx - x.v.x) * a; x.v.z += (wz - x.v.z) * a;
        x.p.x += x.v.x * dt; x.p.z += x.v.z * dt;
        x.p.x = Math.max(X0 + 0.3, Math.min(X1 - 0.3, x.p.x)); x.p.z = Math.max(ZA + 0.25, Math.min(ZB - 0.25, x.p.z));   // im Käfig
      };
      const trennen = () => {
        for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
          const a = S[i], b = S[j], dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz);
          if (d < 0.6 && d > 1e-4) { const k = (0.6 - d) / 2, nx = dx / d, nz = dz / d; a.p.x -= nx * k; a.p.z -= nz * k; b.p.x += nx * k; b.p.z += nz * k; }
        }
      };

      // ---------- Ball ----------
      const ballTick = (dt) => {
        const b = ball.besitzer;
        if (b) {   // am Fuß: etwas vor der Person; wer mit Ball sprintet, legt ihn sich weiter vor
          const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), sp = Math.hypot(b.v.x, b.v.z), c = steuer(b), weit = c && c.sprint && sp > 5 ? 0.35 : 0;
          const zx = b.p.x + fx * (0.45 + sp * 0.04 + weit), zz = b.p.z + fz * (0.45 + sp * 0.04 + weit);
          ball.p.x += (zx - ball.p.x) * Math.min(1, dt * 14); ball.p.z += (zz - ball.p.z) * Math.min(1, dt * 14); ball.v.set(b.v.x, 0, b.v.z);
          ball.p.y = R + (b.jongl > 0 ? Math.abs(Math.sin((0.9 - b.jongl) * Math.PI * 3.3)) * 0.55 : 0);   // Kick-up: Ball tanzt am Fuß
          ball.p.x = Math.max(X0 + R, Math.min(X1 - R, ball.p.x)); ball.p.z = Math.max(ZA + R, Math.min(ZB - R, ball.p.z));   // nicht in der Bande
          if (weit) for (const y of S) if (y.team !== b.team && y.rolle !== 'tw' && y.stun <= 0 && d2(y.p, ball.p) < 0.55 && Math.random() < dt * 2.5) {   // zu weit vorgelegt: stibitzt
            ball.besitzer = y; ball.vorletzter = ball.letzter; ball.letzter = y; b.sperre = 0.5; st[y.team].zweikampf++; uebernehmen(y);
            msg('Zu weit vorgelegt – weg!', '#ffd166', 0.8); kom(y.name + ' spitzelt den Ball weg'); break;
          }
          return;
        }
        const vorZ = ball.p.z;
        ball.v.y -= G * dt; ball.p.addScaledVector(ball.v, dt);
        if (ball.p.y < R) { ball.p.y = R; if (ball.v.y < -1.2) ball.v.y = -ball.v.y * 0.45; else ball.v.y = 0; }
        if (ball.p.y <= R + 0.01) { const f = Math.max(0, 1 - dt * 0.9); ball.v.x *= f; ball.v.z *= f; }
        // Pfosten und Latte
        for (const tz of [ZA, ZB]) for (const px of [XM - PH, XM + PH]) {
          if (Math.hypot(ball.p.x - px, ball.p.z - tz) < 0.17 && ball.p.y < LATTE) { const nx = ball.p.x - px, nz = ball.p.z - tz, l = Math.hypot(nx, nz) || 1, dot = (ball.v.x * nx + ball.v.z * nz) / l; if (dot < 0) { ball.v.x -= 2 * dot * nx / l * 0.8; ball.v.z -= 2 * dot * nz / l * 0.8; msg('Pfosten!', '#ffd166', 0.8); kom('Pfosten! Ganz knapp'); } }
        }
        // Torlinie
        for (const [tz, teamNr] of [[ZA, 0], [ZB, 1]]) {
          if ((vorZ - tz) * (ball.p.z - tz) <= 0 && vorZ !== tz) {
            if (Math.abs(ball.p.x - XM) < PH - R && ball.p.y < LATTE - R) { torGefallen(teamNr); return; }
            const rein = tz === ZA ? 1 : -1;   // daneben oder drüber: Zaun – der Ball springt zurück ins Feld
            ball.p.z = tz + rein * R * 1.2; ball.v.z = Math.abs(ball.v.z) * 0.6 * rein; bandeTon(ball.v.z);
            if (ball.schuss && ball.letzter && ball.letzter.team === teamNr) { msg(ball.p.y > LATTE ? 'Drüber!' : 'Daneben!', '#ffd166', 0.8); kom(ball.p.y > LATTE ? 'Über das Tor' : 'Knapp vorbei'); }
            ball.schuss = false;
          }
        }
        // Seitenbanden: abprallen (Doppelpass mit der Bande geht)
        if (ball.p.x < X0 + R) { ball.p.x = X0 + R; bandeTon(ball.v.x); ball.v.x = Math.abs(ball.v.x) * 0.62; }
        if (ball.p.x > X1 - R) { ball.p.x = X1 - R; bandeTon(ball.v.x); ball.v.x = -Math.abs(ball.v.x) * 0.62; }
        // Torwart-Parade: Schuss aufs Tor, Torwart in Reichweite
        if (ball.schuss === true) {
          const tw = S.find((x) => x.rolle === 'tw' && eigenTor(x.team) === (ball.v.z < 0 ? ZA : ZB));
          if (tw && Math.abs(ball.p.z - tw.p.z) < 0.6 && ball.p.y < 2.3) {
            const weit = Math.abs(ball.p.x - tw.p.x), tempo = Math.hypot(ball.v.x, ball.v.z), hoch = ball.p.y > 1.5 ? 0.1 : 0;
            const imFlow = ball.letzter && flow[ball.letzter.team] > 0;
            const c = Math.max(0, Math.min(0.9, (tw.team === 1 ? 0.62 : 0.66) - (tempo - 14) * 0.025 - weit * 0.24 - hoch)) * (imFlow ? 0.5 : 1);
            const aufsTor = Math.abs(ball.p.x - XM) < PH && ball.p.y < LATTE;
            if (aufsTor && ball.zaehlen) { st[1 - tw.team].aufsTor++; ball.zaehlen = false; }
            if (weit < 2.2 && Math.random() < c) {
              ball.schuss = false; if (weit > 0.6) tw.dive = { s: Math.sign(ball.p.x - tw.p.x), t: 0 };
              if (tempo < 17 && weit < 0.9) { ball.besitzer = tw; ball.letzter = tw; msg(teamMensch(tw.team) && modus !== 'gegeneinander' ? 'Gehalten! 🧤' : 'Der Torwart hält', teamMensch(tw.team) ? '#7CFC9A' : '#ffd166', 1.2); }
              else { ball.v.z *= -0.35; ball.v.x = (Math.random() - 0.5) * 6; ball.v.y = 2; ball.letzter = tw; msg('Pariert!', '#ffd166', 1); }
              kom(tw.name + ' pariert');
            } else ball.schuss = 'vorbei';
          }
        }
        // Annehmen: wer nah ist und nicht gerade geschossen hat
        if (ball.p.y < 0.9) {
          let best = null, bd = 1e9;
          const schnell = Math.hypot(ball.v.x, ball.v.z) > 10, pv0 = ball.passVon;
          for (const x of S) {
            if (x.sperre > 0 || x.stun > 0) continue;
            const d = d2(x.p, ball.p), fremd = pv0 && x.team !== pv0.team;   // scharfe Pässe abzufangen ist schwerer
            const r = x.rolle === 'tw' ? 0.9 : ball.passAn === x ? 0.75 : fremd && schnell ? 0.4 : 0.62;
            if (d < r && d < bd) { bd = d; best = x; }
          }
          if (best) {
            const pv = ball.passVon;
            ball.besitzer = best; ball.schuss = false;
            if (pv && best.team === pv.team && best !== pv) st[best.team].paesseAn++;
            if (pv && best.team !== pv.team) { st[best.team].zweikampf++; msg(best.team === 0 || modus === 'gegeneinander' ? 'Abgefangen!' : 'Pass abgefangen', farbeTeam(modus === 'gegeneinander' ? best.team : best.team === 0 ? 0 : 1), 0.8); kom(best.name + ' fängt den Pass ab'); if (best.eigen) statistik.ballgewinne++; }
            uebernehmen(best, pv && pv.team === best.team ? pv : null);
            ball.passAn = null; ball.passVon = null; ball.passZiel = null; ball.vorletzter = ball.letzter; ball.letzter = best;
          }
        }
      };

      // ---------- Figuren ----------
      const zeichne = (x, dt) => {
        const tempo = Math.hypot(x.v.x, x.v.z);
        let ziel = null;
        const c = steuer(x);
        if (c && c.decken && ball.besitzer && ball.besitzer.team !== x.team) ziel = Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z);   // beim Stellen den Ball anschauen
        else if (tempo > 0.3) ziel = Math.atan2(x.v.x, x.v.z);
        else ziel = Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z);
        let d = ziel - x.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); x.yaw += d * Math.min(1, dt * (tempo > 0.3 ? 10 : 5));
        if (x.sperre > 0) x.sperre -= dt; if (x.stun > 0) x.stun -= dt; if (x.trickCd > 0) x.trickCd -= dt; if (x.jongl > 0) x.jongl -= dt;
        let dreh = 0; if (x.drehT > 0) { x.drehT -= dt; dreh = Math.PI * 2 * (1 - Math.max(0, x.drehT) / 0.5); }
        const f = x.fig; if (!f) return;
        if (f.group.rotation.order !== 'YXZ') f.group.rotation.order = 'YXZ';
        const kurve = Math.max(-0.14, Math.min(0.14, -d * tempo * 0.05));
        let px = x.p.x, py = 0, roll = kurve, lehn = Math.min(0.13, tempo * 0.022);
        if (x.dive) { x.dive.t += dt; const u = Math.min(1, x.dive.t / 0.32); px += x.dive.s * Math.min(1.1, x.dive.t * 5); py = Math.sin(u * Math.PI) * 0.45; roll = -x.dive.s * u * 1.25; lehn = 0; if (x.dive.t > 0.95) x.dive = null; }
        f.group.position.set(px, py, x.p.z); f.group.rotation.set(lehn, x.yaw + dreh, roll);
        if (x.kickT > 0) { x.kickT -= dt; }
        else {
          const anim = tempo > 3 ? 'Run' : tempo > 0.35 ? 'Walk' : 'Idle';
          if (anim !== x.anim) { f.spiele(anim, anim === 'Run' ? { tempo: Math.min(1.3, tempo / 4.6) } : {}); x.anim = anim; }
        }
        if (!x.eigen && f.update) f.update(dt);
        x.marke.position.set(x.p.x, 0.09, x.p.z);
      };

      // ---------- Kamera: von der Seite ----------
      const _cp = new THREE.Vector3(), _ct = new THREE.Vector3();
      camera.position.set(-62, 15, ZM);
      const kamera = (dt) => {
        const bz = Math.max(ZA + 6, Math.min(ZB - 6, ball.p.z)), bx = ball.p.x;
        _cp.set(Math.max(X1 + 3.5, bx + 16.5), 11.6, bz + 1.2);   // näher dran: auf dem iPad waren die Figuren winzig
        _ct.set(bx - 1.5, 0, bz);
        camera.position.lerp(_cp, Math.min(1, dt * 2.4)); camZiel.lerp(_ct, Math.min(1, dt * 3)); camera.lookAt(camZiel);
      };
      const _pr = new THREE.Vector3();
      const amBildschirm = (x, el, dx = 38, dy = -70) => {
        _pr.set(x.p.x, 1.8, x.p.z).project(camera);
        const w = hud.clientWidth || window.innerWidth, hh = hud.clientHeight || window.innerHeight;
        el.style.left = Math.round((_pr.x + 1) / 2 * w + dx) + 'px'; el.style.top = Math.round((1 - _pr.y) / 2 * hh + dy) + 'px';
      };

      // ---------- Eingabe ----------
      const spielLaeuft = () => zustand === 'spiel' || zustand === 'neustart';
      const zielXVon = (c) => { const r = richtungVon(c); return XM + (r ? Math.max(-1, Math.min(1, r.x * 2.2)) : (Math.random() < 0.5 ? -0.5 : 0.5)) * (PH - 0.6); };
      const schussRunter = (c) => {
        if (!spielLaeuft()) return;
        if (ball.besitzer === c.ich) { if (!c.halt) { c.halt = { t0: zeit }; $('meter' + c.k).hidden = false; } return; }
        if (ball.besitzer && ball.besitzer.team !== c.team) c.decken = { t0: zeit };   // halten = stellen
      };
      const schussLos = (c) => {
        if (c.decken) { const g = zeit - c.decken.t0; c.decken = null; if (ball.besitzer && ball.besitzer.team !== c.team) grätsche(c.ich, g > 0.25 ? Math.min(1, g) : 0); return; }
        if (!c.halt) return;
        const k = Math.min(1, (zeit - c.halt.t0) / 0.9); c.halt = null; $('meter' + c.k).hidden = true;
        if (ball.besitzer !== c.ich) return;
        const zuTor = Math.abs(c.ich.p.z - tor(c.team));
        if (zuTor > 24) {   // weit weg: hoher Ball nach vorn statt Torschuss
          const r = richtungVon(c) || { x: 0, z: vor(c.team) };
          schiessen(c.ich, { x: c.ich.p.x + r.x * 20, z: c.ich.p.z + r.z * 20 }, 12 + k * 10, 3 + k * 4); return;
        }
        schuss(c.ich, k, zielXVon(c));
      };
      const passDruck = (c) => {
        if (!spielLaeuft()) return;
        if (ball.besitzer === c.ich) { passen(c.ich, passZiel(c.ich)); return; }
        if (!ball.besitzer || ball.besitzer.team !== c.team) wechseln(c);
      };
      const aktion = (k, a, runter) => {
        const c = C[k]; if (!c || !lauf) return;
        if (zustand === 'replay') { if (runter) replayEnde(); return; }
        if (a === 'schuss') { if (runter) schussRunter(c); else schussLos(c); return; }
        if (a === 'sprint') { c.sprint = runter; const b = B(k, 'sprint'); if (b) b.classList.toggle('an', runter); return; }
        if (!runter) return;
        if (a === 'pass') passDruck(c);
        else if (a === 'steil') steilpass(c);
        else if (a === 'trick' && ball.besitzer === c.ich) trick(c.ich);
      };
      const tasten = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        for (let k = 0; k < TASTEN.length && k < C.length; k++) {
          const T = TASTEN[k];
          for (const a of ['schuss', 'pass', 'steil', 'trick', 'sprint']) if (T[a].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) aktion(k, a, true); return; }
        }
        if (zwei) { gehalten.add(e.code); if (e.code.indexOf('Arrow') === 0) e.preventDefault(); e.stopPropagation(); return; }
        if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyX', 'KeyH'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const tastenHoch = (e) => {
        gehalten.delete(e.code);
        for (let k = 0; k < TASTEN.length && k < C.length; k++) for (const a of ['schuss', 'sprint']) if (TASTEN[k][a].includes(e.code)) { e.preventDefault(); e.stopPropagation(); aktion(k, a, false); return; }
      };
      document.addEventListener('keydown', tasten, true); document.addEventListener('keyup', tastenHoch, true);
      hud.querySelectorAll('[data-a]').forEach((b) => {
        const k = +b.dataset.c, a = b.dataset.a;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); aktion(k, a, true); });
        if (a === 'schuss' || a === 'sprint') { const hoch = (e) => { if (e) e.stopPropagation(); aktion(k, a, false); }; b.addEventListener('pointerup', hoch); b.addEventListener('pointercancel', () => hoch()); b.addEventListener('pointerleave', () => hoch()); }
      });
      // Joysticks zu zweit: Mitte der Fläche = Ruhe, ziehen = laufen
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

      // ---------- Ende: Statistik, dann zurück ----------
      const abpfiff = () => {
        zustand = 'ende'; ende = true; ton('f5_pfiff');
        const gesamt = st[0].besitz + st[1].besitz || 1, pz = (t) => (st[t].paesse ? Math.round(st[t].paesseAn / st[t].paesse * 100) + ' %' : '–');
        const zeile = (name, a, b) => '<tr><td>' + name + '</td><td>' + a + '</td><td>' + b + '</td></tr>';
        const titel = stand[0] === stand[1] ? 'Unentschieden ' + stand[0] + ':' + stand[1]
          : modus === 'gegeneinander' ? TEAMNAME[stand[0] > stand[1] ? 0 : 1] + ' gewinnt ' + Math.max(stand[0], stand[1]) + ':' + Math.min(stand[0], stand[1])
            : stand[0] > stand[1] ? 'Gewonnen! ' + stand[0] + ':' + stand[1] : 'Rot gewinnt ' + stand[1] + ':' + stand[0];
        const el = $('ende');
        el.innerHTML = '<h2>' + titel + '</h2>' +
          '<div class="b5-tabs"><table><thead><tr><th></th><th>' + n0 + '</th><th>' + n1 + '</th></tr></thead><tbody>' +
          zeile('Tore', stand[0], stand[1]) + zeile('Schüsse (aufs Tor)', st[0].schuesse + ' (' + st[0].aufsTor + ')', st[1].schuesse + ' (' + st[1].aufsTor + ')') +
          zeile('Pässe angekommen', pz(0), pz(1)) + zeile('Ballbesitz', Math.round(st[0].besitz / gesamt * 100) + ' %', Math.round(st[1].besitz / gesamt * 100) + ' %') +
          zeile('Ballgewinne', st[0].zweikampf, st[1].zweikampf) + zeile('Tricks', st[0].tricks, st[1].tricks) +
          '</tbody></table></div><button type="button" class="b5-ok hud-interactive" data-k="fertig">Weiter</button>';
        el.hidden = false;
        el.querySelector('[data-k="fertig"]').onclick = () => beenden();
        nach(25, beenden);
      };
      const beenden = () => {
        if (!lauf) return;
        lauf = null; ende = true;
        document.removeEventListener('keydown', tasten, true); document.removeEventListener('keyup', tastenHoch, true);
        hud.remove(); root.classList.remove('sb-modus');
        scene.remove(ballMesh, ballSchatten, ...steuerPfeile, ...passPfeile, ...zielRinge, ...deckRinge); versteckeBall(false); fx.weg();
        for (const x of S) { scene.remove(x.marke); if (!x.eigen && x.fig) scene.remove(x.fig.group); }
        steuerung.fremd = false; steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        fertig({ wir: stand[0], die: stand[1], sieg: stand[0] > stand[1], unentschieden: stand[0] === stand[1], modus, zuZweit: zwei, ...statistik });
      };

      // ---------- Jedes Bild ----------
      tafel(); stilAnzeige(); aufstellen(0);
      nach(1.5, () => msg(zwei ? 'Zu zweit: jede Seite hat Joystick und Knöpfe · zuerst 5 Tore gewinnt' : 'Käfig: Bande nutzen · Schuss halten, grün = genau · zuerst 5 Tore gewinnt', '#fff', 2.8));
      let deckT = 0, letzte = false;
      lauf = {
        stand: () => ({ wir: stand[0], die: stand[1], zustand, uhr: Math.ceil(uhr), ichEigen: C[0].ich === eigen, ballBei: ball.besitzer ? (ball.besitzer === C[0].ich ? 'ich' : (ball.besitzer.team === 0 ? 'blau' : 'rot') + (ball.besitzer.rolle === 'tw' ? '-tw' : '')) : 'frei' }),
        S, ball, C, st, get ich() { return C[0].ich; }, beenden, aktion, replayEnde, abpfiff,
        tick: (dt) => {
          dt = Math.min(dt, 0.05);
          if (zustand === 'replay' && rp) { replayTick(dt); if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; } return; }
          zeit += dt;
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          if (!lauf) return;
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          if (komT > 0) { komT -= dt; if (komT <= 0) $('kom').classList.remove('an'); }
          if (zustand === 'anstoss') { pause -= dt; if (pause <= 0) zustand = 'spiel'; }
          for (const t of [0, 1]) if (flow[t] > 0) { flow[t] -= dt; if (flow[t] <= 0) { flow[t] = 0; if (t === 0) msg('Flow vorbei', '#cfe8ff', 0.8); } if (t === 0) stilAnzeige(); }
          if (zustand === 'spiel') {
            uhr -= dt;
            if (uhr <= 30 && !letzte && !ende) { letzte = true; msg(stand[0] === stand[1] ? '⏱ Noch 30 Sekunden – wer trifft?' : stand[0] < stand[1] ? '⏱ Noch 30 Sekunden – alle nach vorn!' : '⏱ Noch 30 Sekunden – Führung halten!', '#ffd166', 2.2); vib([15, 60, 15]); }
            const bt = ball.besitzer ? ball.besitzer.team : ball.letzter ? ball.letzter.team : -1; if (bt >= 0) st[bt].besitz += dt;
            if (uhr <= 0 && !ende) { ende = true; zustand = 'abpfiff'; ton('f5_pfiff'); msg('Abpfiff ' + stand[0] + ':' + stand[1], '#f2b134', 2.5); nach(2.2, abpfiff); }
          }
          const laeuftSpiel = zustand === 'spiel';
          // Abwehr: automatisch zur Person wechseln, die viel näher am Ball ist
          if (laeuftSpiel) for (const c of C) {
            if (ball.besitzer && ball.besitzer.team === c.team) continue;
            const n = feld(c.team).filter((y) => y === c.ich || !mensch(y)).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p))[0];
            if (n && n !== c.ich && d2(n.p, ball.p) + 5 < d2(c.ich.p, ball.p) && !c.decken) c.ich = n;
          }
          deckT -= dt; if (deckT <= 0) { deckT = 0.4; deckungRechnen(); }
          for (const x of S) {
            let z = null;
            if (laeuftSpiel) {
              const c = steuer(x);
              if (c) {
                const r = richtungVon(c), carrier = ball.besitzer;
                if (c.decken && carrier && carrier.team !== c.team) {   // stellen: zwischen Ball und eigenem Tor bleiben
                  const et = eigenTor(c.team), dx = XM - carrier.p.x, dz = et - carrier.p.z, l = Math.hypot(dx, dz) || 1, abst = 1.05;
                  z = { x: carrier.p.x + dx / l * abst + (r ? r.x * 0.6 : 0), z: carrier.p.z + dz / l * abst + (r ? r.z * 0.6 : 0), tempo: 5.2 };
                } else if (r) z = { x: x.p.x + r.x * 3, z: x.p.z + r.z * 3, tempo: (c.sprint ? 6.6 : 5.0) * Math.max(0.45, r.s) };
                else if (ball.passAn === x && ball.passZiel) z = { x: ball.passZiel.x, z: ball.passZiel.z, tempo: 5.6 };   // dem Pass entgegen
              } else z = zielFuer(x, dt);
            }
            bewege(x, z, dt);
          }
          trennen();
          for (const c of C) {
            const m = $('meter' + c.k);
            if (c.halt) {
              const k = Math.min(1, (zeit - c.halt.t0) / 0.9), f = m.querySelector('.fill');
              f.style.height = (k * 100) + '%'; f.classList.toggle('ok', k >= GRUEN0 && k <= GRUEN1); f.classList.toggle('zuviel', k > 0.88);
              amBildschirm(c.ich, m);
              if (zeit - c.halt.t0 > 1.4) schussLos(c);
            }
          }
          if (laeuftSpiel) ballTick(dt);
          else if (zustand === 'tor') {   // Ball rollt ins Netz
            ball.v.y -= G * dt; ball.p.addScaledVector(ball.v, dt); ball.v.multiplyScalar(Math.max(0, 1 - dt * 5)); if (ball.p.y < R) { ball.p.y = R; ball.v.y = 0; }
          }
          for (const x of S) zeichne(x, dt);
          if (laeuftSpiel || zustand === 'tor') aufnehmen();
          steuerung.pos.x = eigen.p.x; steuerung.pos.z = eigen.p.z;
          ballMesh.position.copy(ball.p); ballMesh.rotation.x += Math.hypot(ball.v.x, ball.v.z) * dt * 4;
          ballSchatten.position.set(ball.p.x, 0.085, ball.p.z);
          for (const c of C) {
            const sp = steuerPfeile[c.k]; sp.visible = true; sp.position.set(c.ich.p.x, 2.35 + Math.sin(zeit * 5 + c.k) * 0.06, c.ich.p.z);
            const pp = passPfeile[c.k]; pp.visible = ball.besitzer === c.ich && laeuftSpiel && !c.halt;
            if (pp.visible) { const z = passZiel(c.ich); if (z) pp.position.set(z.p.x, 2.2, z.p.z); else pp.visible = false; }
            // Zielring im Tor beim Schuss-Halten (nah genug am Tor)
            const zr = zielRinge[c.k]; zr.visible = !!c.halt && ball.besitzer === c.ich && Math.abs(c.ich.p.z - tor(c.team)) <= 24;
            if (zr.visible) { const k = Math.min(1, (zeit - c.halt.t0) / 0.9), gx = zielXVon(c); zr.position.set(zr.visible && zr.userData.x != null ? zr.userData.x + (gx - zr.userData.x) * Math.min(1, dt * 10) : gx, 0.35 + k * 1.9, tor(c.team)); zr.userData.x = zr.position.x; zr.material.color.set(k >= GRUEN0 && k <= GRUEN1 ? '#7CFC9A' : k > 0.88 ? '#ff6b6b' : FARBEN[c.k]); }
            else zr.userData.x = null;
            const dr = deckRinge[c.k]; dr.visible = !!c.decken && !!ball.besitzer && ball.besitzer.team !== c.team; if (dr.visible) dr.position.set(ball.besitzer.p.x, 0.095, ball.besitzer.p.z);
          }
          const m = Math.max(0, Math.floor(uhr / 60)), s = Math.max(0, Math.floor(uhr % 60));
          $('uhr').textContent = m + ':' + (s < 10 ? '0' : '') + s; $('uhr').classList.toggle('knapp', uhr < 30);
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
