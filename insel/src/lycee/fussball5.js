// Annexe Junglinster – Straßenfußball 5 gegen 5 im Käfig auf dem Stade (Auftrag Dez. 2026: „ähnlich wie FIFA, 5 gegen 5“,
// danach „sowas wie Straßenfußball wäre super“). Banden statt Aus: der Ball prallt ab, kein Einwurf, keine Ecke.
// Trick-Knopf (T): Richtung wählt den Trick – zur Seite = Übersteiger, zurück = 360er-Drehung, Gegner direkt vor dir =
// Tunnel (durch die Beine), Gegner etwas weiter weg = Lupfer, frei = Kick-up. Tricks füllen die Style-Leiste; voll = Flow
// (ein paar Sekunden schneller, Tricks gelingen öfter, Torhüter halten schlechter). Wer zuerst 5 Tore hat, gewinnt.
// Je ein Torwart und vier Feldspieler, Trikots blau gegen rot. Du steuerst immer die Person deines Teams, die den Ball hat
// (wie bei FIFA wechselt die Steuerung beim Pass mit). In der Abwehr: Q = zur Person wechseln, die am nächsten am Ball ist.
// Pass: Q (in Laufrichtung, sonst zur freiesten Person) · Schuss: E halten (Kraftbalken) und loslassen, Richtung = Joystick ·
// Shift = Sprint · E in der Abwehr = Ball abnehmen (Grätsche). Einwurf, Ecke, Abstoß und Anstoß laufen von selbst.
// Steilpass: R (Knopf „Steil“) spielt den Ball in den Lauf, vor die Mitspielerin/den Mitspieler; wer einen Pass bekommt
// und gesteuert wird, läuft dem Ball von selbst entgegen, solange man nicht selbst lenkt.
// Spielzeit 4 Minuten. Kamera von der Seite wie im Fernsehen.
import * as THREE from 'three';

const G = 9.81, R = 0.11;
const XM = -86, X0 = -98, X1 = -74;               // Käfig: Banden bei x −98 und −74 (campus.js)
const ZA = -26, ZB = 10, ZM = (ZA + ZB) / 2;       // Torlinien (z): wir greifen das Tor bei ZA an
const PH = 3.66, LATTE = 2.44, SPIELZEIT = 240, ZIEL_TORE = 5, FLOW = 9;
// Grundpositionen (x relativ zur Mitte, z = 0 eigene Torlinie … 1 gegnerische Torlinie)
const AUFSTELLUNG = [[0, 0.03, 'tw'], [-5.5, 0.25, 'abw'], [5.5, 0.25, 'abw'], [-5, 0.62, 'st'], [5, 0.62, 'st']];

export function createFussball5({ scene, camera, steuerung, input, root, audio, holeTrikot, vib = () => {}, versteckeBall = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('f5_kick', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 140, t, 0.002, 0.08, 0.12, bus); h.burst(t, 0.04, 'bandpass', 700, 1, 0.06, bus); });
    audio.register('f5_pfiff', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 2600, t, 0.005, 0.4, 0.05, bus); h.tone('sine', 2780, t + 0.06, 0.005, 0.3, 0.04, bus); });
    audio.register('f5_bande', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.09, 'lowpass', 380, 1, 0.1, bus); h.tone('sine', 90, t, 0.002, 0.1, 0.08, bus); });
    audio.register('f5_trick', (ctx, bus) => { const t = ctx.currentTime; h.tone('triangle', 660, t, 0.004, 0.08, 0.05, bus); h.tone('triangle', 990, t + 0.07, 0.004, 0.1, 0.05, bus); });
    audio.register('f5_jubel', (ctx, bus) => { const t = ctx.currentTime; for (let i = 0; i < 4; i++) h.burst(t + i * 0.12, 0.5, 'bandpass', 700 + i * 150, 0.6, 0.05, bus); });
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
  const steuerPfeil = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), markeMat('#ffd166', 0.95)); steuerPfeil.rotation.x = Math.PI;
  const passPfeil = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 12), markeMat('#7CFC9A', 0.95)); passPfeil.rotation.x = Math.PI;

  let lauf = null;
  function spiel({ ichFigur = null, staerke = 1, leicht = false, ichName = 'Du' } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (fertig) => {
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      const neu = (fig, team, rolle, i, opt = {}) => ({ fig, team, rolle, i, eigen: !!opt.eigen, name: opt.name || '', staerke: opt.staerke || 1, p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, sperre: 0, stun: 0, anim: '', marke: null });
      const S = [];
      for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) {
        const eigen = t === 0 && i === 3;   // du spielst links vorne
        const fig = eigen ? (ichFigur || steuerung.figur) : await holeTrikot(t, i);
        S.push(neu(fig, t, AUFSTELLUNG[i][2], i, { eigen, name: eigen ? ichName : '', staerke: t === 1 ? staerke * (leicht ? 0.75 : 1) : 1 }));
      }
      for (const x of S) {
        if (!x.eigen && x.fig) { scene.add(x.fig.group); x.fig.group.visible = true; }
        x.marke = marke(x.team === 0 ? '#4fa3ff' : '#ff6b6b', 0.36, 0.44); scene.add(x.marke);
      }
      scene.add(ballMesh, ballSchatten, steuerPfeil, passPfeil); versteckeBall(true);
      steuerung.frei = false; steuerung.kameraAus = true; steuerung.fremd = true;
      const eigen = S.find((x) => x.eigen);
      let ich = eigen;   // gesteuerte Person
      const tor = (team) => (team === 0 ? ZA : ZB);           // Tor, auf das das Team schießt
      const eigenTor = (team) => (team === 0 ? ZB : ZA);
      const vor = (team) => (team === 0 ? -1 : 1);            // Richtung zum gegnerischen Tor (z)

      // ---------- Zustand ----------
      const stand = [0, 0], statistik = { tore: 0, vorlagen: 0, schuesse: 0, paraden: 0, ballgewinne: 0, tricks: 0 };
      const ball = { p: new THREE.Vector3(XM, R, ZM), v: new THREE.Vector3(), besitzer: null, letzter: null, vorletzter: null };
      let zustand = 'anstoss', pause = 1.6, zeit = 0, uhr = SPIELZEIT, msgT = 0, sprint = false, schussHalt = null, ende = false;
      const stil = [0, 0], flow = [0, 0], letzterTrick = [-9, -9];   // Style-Leiste und Flow je Team

      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb f5';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>Annexe Blau</b><span data-t="wir">0</span></div><div class="sb-mitte"><i data-t="uhr">4:00</i><small>5 gegen 5</small></div><div class="sb-t die"><span data-t="die">0</span><b>Annexe Rot</b></div></div>' +
        '<div class="sb-msg" data-t="msg"></div><div class="sb-meter f5-kraft" data-t="meter" hidden><i class="fill" data-t="fill"></i></div>' +
        '<div class="sb-tipp"><span class="pc" data-t="tipp-pc"></span><span class="touch" data-t="tipp-touch"></span></div>' +
        '<div class="sb-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-k="schuss">Schuss</button><button type="button" class="sb-k hud-interactive" data-k="pass">Pass</button><button type="button" class="sb-k hud-interactive" data-k="sprint">Sprint</button></div>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]'), K = (n) => hud.querySelector('[data-k="' + n + '"]');
      { const b = document.createElement('button'); b.type = 'button'; b.className = 'sb-k hud-interactive'; b.dataset.k = 'steil'; b.textContent = 'Steil'; K('pass').after(b); }
      { const b = document.createElement('button'); b.type = 'button'; b.className = 'sb-k hud-interactive f5-trick'; b.dataset.k = 'trick'; b.textContent = 'Trick'; K('steil').after(b); }
      const stilEl = document.createElement('div'); stilEl.className = 'f5-stil'; stilEl.innerHTML = '<b>STYLE</b><i><u></u></i><span></span>'; hud.querySelector('.sb-tafel').after(stilEl);
      const stilAnzeige = () => { stilEl.querySelector('u').style.width = Math.round(flow[0] > 0 ? flow[0] / FLOW * 100 : stil[0]) + '%'; stilEl.classList.toggle('flow', flow[0] > 0); stilEl.querySelector('span').textContent = flow[0] > 0 ? 'FLOW' : ''; hud.classList.toggle('flow', flow[0] > 0); };
      const msg = (t, farbe = '#fff', sek = 1.6) => { const m = $('msg'); m.textContent = t; m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const tafel = () => { $('wir').textContent = stand[0]; $('die').textContent = stand[1]; };
      let modusAlt = '';
      const knoepfe = () => {
        const angriff = ball.besitzer ? ball.besitzer.team === 0 : null, modus = angriff === false ? 'abwehr' : 'angriff';
        if (modus === modusAlt) return; modusAlt = modus;
        K('schuss').textContent = modus === 'abwehr' ? 'Grätsche' : 'Schuss';
        K('pass').textContent = modus === 'abwehr' ? 'Wechseln' : 'Pass'; K('steil').hidden = modus === 'abwehr'; K('trick').hidden = modus === 'abwehr';
        $('tipp-pc').innerHTML = modus === 'abwehr' ? '<kbd>WASD</kbd> laufen · <kbd>E</kbd> Ball abnehmen · <kbd>Q</kbd> Person wechseln · <kbd>Shift</kbd> Sprint' : '<kbd>WASD</kbd> laufen · <kbd>Q</kbd> Pass · <kbd>E</kbd> halten = Schuss (Kraft) · <kbd>Shift</kbd> Sprint' + ' · <kbd>R</kbd> Steilpass' + ' · <kbd>T</kbd> Trick (Richtung wählt)';
        $('tipp-touch').textContent = modus === 'abwehr' ? 'Links: laufen · Grätsche · Wechseln' : 'Links: laufen · Pass · Schuss halten (Kraft)' + ' · Steil = in den Lauf' + ' · Trick + Richtung';
      };

      // ---------- Hilfen ----------
      const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
      const team = (t) => S.filter((x) => x.team === t);
      const feld = (t) => S.filter((x) => x.team === t && x.rolle !== 'tw');
      const gegnerNah = (x) => { let m = 1e9; for (const y of S) if (y.team !== x.team) m = Math.min(m, d2(x.p, y.p)); return m; };
      const camZiel = new THREE.Vector3(XM, 0, ZM);
      const richtung = (mx, my) => {
        if (Math.hypot(mx, my) < 0.15) return null;
        const fx = camZiel.x - camera.position.x, fz = camZiel.z - camera.position.z, l = Math.hypot(fx, fz) || 1, vx = fx / l, vz = fz / l, rx = -vz, rz = vx;
        const dx = vx * my + rx * mx, dz = vz * my + rz * mx, ll = Math.hypot(dx, dz) || 1;
        return { x: dx / ll, z: dz / ll, s: Math.min(1, Math.hypot(mx, my)) };
      };
      const passZiel = (von) => {
        const m = team(von.team).filter((y) => y !== von && y.rolle !== 'tw'); if (!m.length) return null;
        const r = von === ich ? richtung(input.state.move.x, input.state.move.y) : null;
        if (r) { let best = null, bw = -2; for (const y of m) { const dx = y.p.x - von.p.x, dz = y.p.z - von.p.z, l = Math.hypot(dx, dz) || 1, w = (dx * r.x + dz * r.z) / l - l * 0.006; if (w > bw) { bw = w; best = y; } } if (bw > 0.35) return best; }
        // frei und eher nach vorn
        return m.slice().sort((a, b) => (gegnerNah(b) + (b.p.z - von.p.z) * vor(von.team) * 0.25) - (gegnerNah(a) + (a.p.z - von.p.z) * vor(von.team) * 0.25))[0];
      };

      // ---------- Ballaktionen ----------
      const schiessen = (x, ziel, tempo, hoch = 0) => {
        const dx = ziel.x - ball.p.x, dz = ziel.z - ball.p.z, l = Math.hypot(dx, dz) || 1;
        ball.v.set(dx / l * tempo, hoch, dz / l * tempo); ball.p.y = Math.max(ball.p.y, R + 0.02);
        ball.vorletzter = ball.letzter; ball.letzter = x; ball.besitzer = null; x.sperre = 0.35; ton('f5_kick');
        if (x.fig) x.fig.spiele('Kick_Right', { einmal: true }); x.anim = 'kick'; x.kickT = 0.45;
      };
      const passen = (x, an) => {
        if (ball.besitzer !== x || !an) return;
        const z = { x: an.p.x + an.v.x * 0.55, z: an.p.z + an.v.z * 0.55 }, l = d2(ball.p, z);
        schiessen(x, z, Math.max(9, Math.min(21, l * 1.35 + 5)), l > 18 ? 3.2 : 0.4);
        ball.passVon = x; ball.passAn = an; ball.passZiel = z;
        if (x.team === 0) ich = an;   // Steuerung geht mit (wie bei FIFA)
      };
      // Steilpass: in den freien Raum vor der Person (Richtung gegnerisches Tor), etwas schärfer gespielt
      const steilpass = () => {
        if ((zustand !== 'spiel' && zustand !== 'neustart') || ball.besitzer !== ich) return;
        const an = passZiel(ich); if (!an) return;
        const z = { x: Math.max(X0 + 1.5, Math.min(X1 - 1.5, an.p.x + (XM - an.p.x) * 0.15)), z: Math.max(ZA + 1.5, Math.min(ZB - 1.5, an.p.z + vor(0) * 7)) };
        schiessen(ich, z, Math.max(11, Math.min(22, d2(ball.p, z) * 1.3 + 6)), 0.4);
        ball.passVon = ich; ball.passAn = an; ball.passZiel = z; ich = an;
        msg('Steilpass!', '#cfe8ff', 0.8);
      };
      const schuss = (x, kraft, zielX) => {
        if (ball.besitzer !== x) return;
        const genau = x === ich ? 1 : 0.8 + x.staerke * 0.1, streu = (kraft > 0.88 ? 1.6 : 0.7) / genau;
        const z = { x: zielX + (Math.random() - 0.5) * streu, z: tor(x.team) };
        schiessen(x, z, 13 + kraft * 15, 1.6 + kraft * 4.2 + (kraft > 0.9 ? 1.5 : 0));
        if (x.team === 0 && x === ich) statistik.schuesse++;
        ball.schuss = true;
      };
      const grätsche = (x) => {
        const b = ball.besitzer; if (!b || b.team === x.team || x.stun > 0) return false;
        if (d2(x.p, b.p) > 1.35) { if (x === ich) msg('Zu weit weg', '#ffd166', 0.6); x.stun = 0.4; return false; }
        const c = x === ich ? 0.55 : 0.35 * x.staerke;
        if (Math.random() < c) {
          ball.besitzer = null; ball.v.set((x.p.x - b.p.x) * 2 + (Math.random() - 0.5) * 2, 0.5, (x.p.z - b.p.z) * 2 + (Math.random() - 0.5) * 2); b.sperre = 0.6; b.stun = 0.4;
          if (x.team === 0) { ich = x; if (x === ich) statistik.ballgewinne++; msg('Ball erobert!', '#7CFC9A', 0.9); }
          return true;
        }
        x.stun = 0.7; if (x === ich) msg('Daneben – kurz warten', '#ffd166', 0.7); return false;
      };
      // ---------- Tricks und Style (Straßenfußball) ----------
      const bandeTon = (v) => { if (Math.abs(v) > 3) ton('f5_bande'); };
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
      const NAMEN = { tunnel: 'TUNNEL! 🔥', uebersteiger: 'Übersteiger', dreh: '360er-Drehung', lupfer: 'Lupfer', kickup: 'Kick-up' };
      const trick = (x) => {
        if (ball.besitzer !== x || (x.trickCd || 0) > 0 || zustand !== 'spiel' || x.rolle === 'tw') return null;
        const eigenT = x === ich, r = eigenT ? richtung(input.state.move.x, input.state.move.y) : null;
        const fx = Math.sin(x.yaw), fz = Math.cos(x.yaw), v = vorne(x), bonus = flow[x.team] > 0 ? 0.15 : 0;
        let art;
        const vorwaerts = () => (v.y && v.d < 1.9 ? 'tunnel' : v.y && v.d < 4 ? 'lupfer' : 'kickup');
        if (r) { const vw = r.x * fx + r.z * fz; art = vw < -0.45 ? 'dreh' : Math.abs(vw) < 0.6 ? 'uebersteiger' : vorwaerts(); } else art = vorwaerts();
        if (!eigenT && art === 'kickup') art = 'uebersteiger';
        x.trickCd = 0.55; letzterTrick[x.team] = zeit; ton('f5_trick'); if (eigenT) statistik.tricks++;
        const zeige = (t) => msg(x.team === 0 ? t : 'Rot: ' + t, x.team === 0 ? (art === 'tunnel' ? '#7CFC9A' : '#cfe8ff') : '#ffb4a2', 0.9);
        if (art === 'tunnel') {
          const y = v.y;
          if (Math.random() > (eigenT ? 0.72 : 0.45 * x.staerke) + bonus + (y.stun > 0 ? 0.2 : 0)) {   // hängen geblieben
            ball.besitzer = y; ball.letzter = y; x.stun = 0.5; x.sperre = 0.5;
            if (y.team === 0 && y.rolle !== 'tw') ich = y;
            msg(x.team === 0 ? 'Hängen geblieben' : 'Tunnel abgewehrt!', x.team === 0 ? '#ffd166' : '#7CFC9A', 0.8); return 'fehl';
          }
          const z = feldPunkt(y.p.x + fx * 1.7, y.p.z + fz * 1.7);
          ball.besitzer = null; ball.p.y = R; ball.v.set((z.x - ball.p.x) * 3.2, 0, (z.z - ball.p.z) * 3.2); ball.letzter = x;
          ausspielen(y, 1.0); y.sperre = 1.0; x.sperre = 0.15; ball.passAn = x; ball.passZiel = z; ball.passVon = null;
          zeige(NAMEN.tunnel); stilDazu(x.team, 34); vib(20); return art;
        }
        if (art === 'uebersteiger' || art === 'dreh') {
          let sx = Math.random() < 0.5 ? -1 : 1;
          if (r && art === 'uebersteiger') sx = (r.x * fz - r.z * fx) >= 0 ? 1 : -1;
          x.dash = { x: fz * sx * (art === 'dreh' ? 0.7 : 1), z: -fx * sx * (art === 'dreh' ? 0.7 : 1), t: art === 'dreh' ? 0.3 : 0.26 };
          if (art === 'dreh') x.drehT = 0.5;
          for (const y of S) if (y.team !== x.team && y.rolle !== 'tw' && d2(y.p, x.p) < (art === 'dreh' ? 2.0 : 2.6) && Math.random() < (eigenT ? 0.85 : 0.6) + bonus) ausspielen(y, 0.75);
          zeige(NAMEN[art]); stilDazu(x.team, 16); return art;
        }
        if (art === 'lupfer') {
          const weit = Math.max(3.6, v.d + 2.2), z = feldPunkt(x.p.x + fx * weit, x.p.z + fz * weit), T = 0.8;
          ball.besitzer = null; ball.p.y = R + 0.05; ball.v.set((z.x - ball.p.x) / T, G * T / 2, (z.z - ball.p.z) / T); ball.letzter = x;
          if (v.y) { v.y.sperre = 0.9; if (Math.random() < 0.8 + bonus) ausspielen(v.y, 0.5); }
          x.sperre = 0.3; ball.passAn = x; ball.passZiel = z; ball.passVon = null;
          if (x.fig) x.fig.spiele('Kick_Right', { einmal: true }); x.kickT = 0.4; x.anim = 'kick';
          zeige(NAMEN.lupfer); stilDazu(x.team, 22); return art;
        }
        // Kick-up: Ball tanzt am Fuß (zählt nur alle zwei Sekunden richtig)
        x.jongl = 0.9; zeige(NAMEN.kickup); stilDazu(x.team, zeit - (x.letzterKickup || -9) > 2 ? 7 : 2); x.letzterKickup = zeit;
        return art;
      };
      const trickDruck = () => { if (ball.besitzer === ich) trick(ich); };
      const wechseln = () => {
        const kand = feld(0).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p));
        const n = kand[0] === ich ? kand[1] : kand[0]; if (n) ich = n;
      };

      // ---------- Ablauf ----------
      // Später (in Spielzeit, nicht in Echtzeit – läuft auch auf langsamen Geräten und im Test gleich)
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });
      const aufstellen = (anstossTeam) => {
        zustand = 'anstoss'; pause = 1.4; ball.p.set(XM, R, ZM); ball.v.set(0, 0, 0); ball.besitzer = null; ball.schuss = false; ball.passAn = null; ball.passZiel = null;
        for (const x of S) {
          const a = AUFSTELLUNG[x.i], tz = eigenTor(x.team), z = tz + (tor(x.team) - tz) * a[1] * 0.92;
          x.p.set(XM + a[0] * (x.team === 0 ? 1 : -1), 0, Math.max(ZA + 0.5, Math.min(ZB - 0.5, z))); x.v.set(0, 0, 0); x.yaw = x.team === 0 ? Math.PI : 0; x.stun = 0; x.sperre = 0;
          // nicht in die gegnerische Hälfte beim Anstoß
          if (x.team === 0) x.p.z = Math.max(x.p.z, ZM + 0.6); else x.p.z = Math.min(x.p.z, ZM - 0.6);
        }
        const st = feld(anstossTeam).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p))[0];
        st.p.set(XM + 0.1, 0, ZM + vor(anstossTeam) * -0.5); ball.besitzer = st; ball.letzter = st;
        if (anstossTeam === 0) ich = st;
        msg(anstossTeam === 0 ? 'Anstoß – ihr habt den Ball' : 'Anstoß Rot', '#fff', 1.2); ton('f5_pfiff');
      };
      const torGefallen = (teamNr) => {
        stand[teamNr]++; tafel(); ton('f5_jubel'); vib(30);
        const schuetze = ball.letzter, vorlage = ball.vorletzter && ball.vorletzter.team === teamNr && ball.vorletzter !== schuetze ? ball.vorletzter : null;
        if (teamNr === 0 && schuetze && schuetze.eigen) statistik.tore++;
        if (teamNr === 0 && vorlage && vorlage.eigen) statistik.vorlagen++;
        const style = zeit - letzterTrick[teamNr] < 5;
        msg('⚽ TOR! ' + (teamNr === 0 ? (schuetze && schuetze.eigen ? 'Du triffst!' : 'Blau trifft') : 'Rot trifft') + '  ' + stand[0] + ':' + stand[1] + (style ? ' · Style-Tor!' : ''), teamNr === 0 ? '#7CFC9A' : '#ffb4a2', 2.2);
        if (style) stilDazu(teamNr, 20);
        for (const x of team(teamNr)) if (x.fig && !x.eigen) x.fig.spiele('Jubeln', { einmal: true });
        if (teamNr === 0 && eigen.fig && schuetze && schuetze.eigen) eigen.fig.spiele('Jubeln', { einmal: true });
        zustand = 'tor'; pause = 2.4;
        if (stand[teamNr] >= ZIEL_TORE) {   // wer zuerst fünf Tore hat, gewinnt
          ende = true; zustand = 'ende';
          nach(1.6, () => { ton('f5_pfiff'); msg(teamNr === 0 ? 'Fünf Tore – gewonnen! ' + stand[0] + ':' + stand[1] : 'Rot hat fünf Tore – ' + stand[0] + ':' + stand[1], '#f2b134', 3); });
          nach(4.6, beenden); return;
        }
        nach(2.4, () => { if (!ende) aufstellen(1 - teamNr); });
      };

      // ---------- KI ----------
      const zielFuer = (x, dt) => {
        const hatBall = ball.besitzer === x, meinTeamHat = ball.besitzer && ball.besitzer.team === x.team, frei = !ball.besitzer;
        const v = vor(x.team), tz = tor(x.team), et = eigenTor(x.team);
        if (x.rolle === 'tw') {
          // Torwart: auf der Linie zwischen Ball und Tormitte, kommt raus, wenn der Ball nah und frei ist
          if (hatBall) { x.halt = (x.halt || 0) + dt; if (x.halt > 1.0) { const z = passZiel(x); if (z) { passen(x, z); x.halt = 0; } } return { x: x.p.x, z: x.p.z, tempo: 0 }; }
          x.halt = 0;
          const nah = d2(ball.p, { x: XM, z: et }) < 6 && frei && ball.p.y < 1.2;
          if (nah) return { x: ball.p.x, z: ball.p.z, tempo: 5.5 };
          const fx = Math.max(-PH + 0.4, Math.min(PH - 0.4, (ball.p.x - XM) * 0.35));
          return { x: XM + fx, z: et + v * 0.6, tempo: 5 };
        }
        if (hatBall) {
          x.halt = (x.halt || 0) + dt;
          const zuTor = Math.abs(x.p.z - tz), gn = gegnerNah(x);
          if (gn < 2.0 && x.halt > 0.25 && Math.random() < dt * 0.9 && trick(x)) return null;   // Straßenfußball: auch die KI trickst
          if (zuTor < 15 && (gn > 2.2 || zuTor < 8) && Math.random() < dt * 2.5) { schuss(x, 0.45 + Math.random() * 0.4, XM + (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.8)); return null; }
          if (gn < 2.2 && x.halt > 0.35 && Math.random() < dt * 3) { const z = passZiel(x); if (z) { passen(x, z); return null; } }
          if (x.halt > 2.8 && Math.random() < dt * 1.5) { const z = passZiel(x); if (z) { passen(x, z); return null; } }
          // dribbeln: Richtung Tor, am nächsten Gegner vorbei
          let sx = (XM - x.p.x) * 0.06, sz = v;
          for (const y of S) if (y.team !== x.team && d2(y.p, x.p) < 3) { sx += (x.p.x - y.p.x) * 0.35; }
          const l = Math.hypot(sx, sz) || 1;
          return { x: x.p.x + sx / l * 4, z: x.p.z + sz / l * 4, tempo: 4.6 + x.staerke * 0.4 };
        }
        // Ball frei oder beim Gegner: die zwei Nächsten jagen ihn
        const jaeger = feld(x.team).filter((y) => y !== ich || x.team === 1).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p));
        if (!meinTeamHat && (jaeger[0] === x || (frei && jaeger[1] === x))) {
          if (ball.besitzer && d2(x.p, ball.besitzer.p) < 1.15 && Math.random() < dt * 0.9 * x.staerke) grätsche(x);
          const vz = ball.besitzer ? ball.besitzer.v : ball.v;
          return { x: ball.p.x + vz.x * 0.25, z: ball.p.z + vz.z * 0.25, tempo: 5.6 * (0.85 + x.staerke * 0.15) };
        }
        // Position halten: Aufstellung, mit dem Ball verschoben
        const a = AUFSTELLUNG[x.i], seite = x.team === 0 ? 1 : -1;
        let z = et + (tz - et) * a[1] + (ball.p.z - ZM) * 0.55;
        if (meinTeamHat && x.rolle === 'st') z += v * 4;        // Stürmer laufen sich vorne frei
        if (!meinTeamHat && x.rolle === 'abw') z -= v * 2.5;    // Abwehr fällt zurück
        const xx = XM + a[0] * seite * 1.15 + (ball.p.x - XM) * 0.3;
        return { x: xx, z: Math.max(ZA + 1, Math.min(ZB - 1, z)), tempo: 4.4 };
      };

      // ---------- Bewegung ----------
      const bewege = (x, ziel, dt) => {
        let wx = 0, wz = 0;
        if (ziel) { const dx = ziel.x - x.p.x, dz = ziel.z - x.p.z, d = Math.hypot(dx, dz); if (d > 0.1) { const t = Math.min(ziel.tempo * (flow[x.team] > 0 ? 1.15 : 1), d * 3); wx = dx / d * t; wz = dz / d * t; } }
        if (x.stun > 0) { wx *= 0.2; wz *= 0.2; }
        if (ball.besitzer === x) { wx *= 0.92; wz *= 0.92; }
        if (x === ich && schussHalt) { wx *= 0.35; wz *= 0.35; }
        let a = Math.min(1, dt * (x === ich ? 9 : 6));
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
        if (b) {   // am Fuß: etwas vor der Person
          const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), sp = Math.hypot(b.v.x, b.v.z);
          const zx = b.p.x + fx * (0.45 + sp * 0.04), zz = b.p.z + fz * (0.45 + sp * 0.04);
          ball.p.x += (zx - ball.p.x) * Math.min(1, dt * 14); ball.p.z += (zz - ball.p.z) * Math.min(1, dt * 14); ball.v.set(b.v.x, 0, b.v.z);
          ball.p.y = R + (b.jongl > 0 ? Math.abs(Math.sin((0.9 - b.jongl) * Math.PI * 3.3)) * 0.55 : 0);   // Kick-up: Ball tanzt am Fuß
          ball.p.x = Math.max(X0 + R, Math.min(X1 - R, ball.p.x)); ball.p.z = Math.max(ZA + R, Math.min(ZB - R, ball.p.z));   // nicht in der Bande
          return;
        }
        const vorZ = ball.p.z;
        ball.v.y -= G * dt; ball.p.addScaledVector(ball.v, dt);
        if (ball.p.y < R) { ball.p.y = R; if (ball.v.y < -1.2) ball.v.y = -ball.v.y * 0.45; else ball.v.y = 0; }
        if (ball.p.y <= R + 0.01) { const f = Math.max(0, 1 - dt * 0.9); ball.v.x *= f; ball.v.z *= f; }
        // Pfosten und Latte
        for (const tz of [ZA, ZB]) for (const px of [XM - PH, XM + PH]) {
          if (Math.hypot(ball.p.x - px, ball.p.z - tz) < 0.17 && ball.p.y < LATTE) { const nx = ball.p.x - px, nz = ball.p.z - tz, l = Math.hypot(nx, nz) || 1, dot = (ball.v.x * nx + ball.v.z * nz) / l; if (dot < 0) { ball.v.x -= 2 * dot * nx / l * 0.8; ball.v.z -= 2 * dot * nz / l * 0.8; msg('Pfosten!', '#ffd166', 0.8); } }
        }
        // Torlinie
        for (const [tz, teamNr] of [[ZA, 0], [ZB, 1]]) {
          if ((vorZ - tz) * (ball.p.z - tz) <= 0 && vorZ !== tz) {
            if (Math.abs(ball.p.x - XM) < PH - R && ball.p.y < LATTE - R) { torGefallen(teamNr); return; }
            // daneben oder drüber: Bande bzw. Zaun – der Ball springt zurück ins Feld, es geht weiter
            const rein = tz === ZA ? 1 : -1;
            ball.p.z = tz + rein * R * 1.2; ball.v.z = Math.abs(ball.v.z) * 0.6 * rein; bandeTon(ball.v.z);
            if (ball.schuss && ball.letzter && ball.letzter.team === teamNr) msg('Daneben!', '#ffd166', 0.8);
            ball.schuss = false;
          }
        }
        // Seitenbanden: abprallen (Doppelpass mit der Bande geht)
        if (ball.p.x < X0 + R) { ball.p.x = X0 + R; bandeTon(ball.v.x); ball.v.x = Math.abs(ball.v.x) * 0.62; }
        if (ball.p.x > X1 - R) { ball.p.x = X1 - R; bandeTon(ball.v.x); ball.v.x = -Math.abs(ball.v.x) * 0.62; }
        // Torwart-Parade: Schuss aufs Tor, Torwart in Reichweite
        if (ball.schuss) {
          const tw = S.find((x) => x.rolle === 'tw' && eigenTor(x.team) === (ball.v.z < 0 ? ZA : ZB));
          if (tw && Math.abs(ball.p.z - tw.p.z) < 0.6 && ball.p.y < 2.3) {
            const weit = Math.abs(ball.p.x - tw.p.x), tempo = Math.hypot(ball.v.x, ball.v.z);
            const imFlow = ball.letzter && flow[ball.letzter.team] > 0;
            const c = Math.max(0, Math.min(0.9, (tw.team === 1 ? 0.62 : 0.66) - (tempo - 14) * 0.025 - weit * 0.22)) * (imFlow ? 0.5 : 1);
            if (weit < 2.2 && Math.random() < c) {
              ball.schuss = false; if (weit > 0.6) tw.dive = { s: Math.sign(ball.p.x - tw.p.x) * (tw.team === 0 ? 1 : 1), t: 0 };
              if (tempo < 17 && weit < 0.9) { ball.besitzer = tw; ball.letzter = tw; msg(tw.team === 0 ? 'Gehalten! 🧤' : 'Der Torwart hält', tw.team === 0 ? '#7CFC9A' : '#ffd166', 1.2); }
              else { ball.v.z *= -0.35; ball.v.x = (Math.random() - 0.5) * 6; ball.v.y = 2; ball.letzter = tw; msg(tw.team === 0 ? 'Abgewehrt!' : 'Pariert!', '#ffd166', 1); }
              if (tw.team === 1 && ball.letzter && ball.letzter === tw) statistik.paraden += 0;
            } else ball.schuss = 'vorbei';
          }
        }
        // Annehmen: wer nah ist und nicht gerade geschossen hat
        if (ball.p.y < 0.9) {
          let best = null, bd = 1e9;
          for (const x of S) { if (x.sperre > 0 || x.stun > 0) continue; const d = d2(x.p, ball.p); const r = x.rolle === 'tw' ? 0.9 : 0.62; if (d < r && d < bd) { bd = d; best = x; } }
          if (best) {
            const warTeam = ball.letzter ? ball.letzter.team : -1;
            ball.besitzer = best; ball.schuss = false;
            if (best.team === 0 && best.rolle !== 'tw') ich = best;
            if (warTeam === 1 && best.team === 0 && best.rolle !== 'tw' && best === ich) { statistik.ballgewinne++; }
            if (ball.passAn && ball.passVon && best !== ball.passAn && best.team !== ball.passVon.team) msg(best.team === 0 ? 'Abgefangen!' : 'Pass abgefangen', best.team === 0 ? '#7CFC9A' : '#ffb4a2', 0.8);
            ball.passAn = null; ball.passVon = null; ball.passZiel = null; ball.vorletzter = ball.letzter; ball.letzter = best;
          }
        }
      };

      // ---------- Figuren ----------
      const zeichne = (x, dt) => {
        const tempo = Math.hypot(x.v.x, x.v.z);
        let ziel = null;
        if (tempo > 0.3) ziel = Math.atan2(x.v.x, x.v.z);
        else ziel = Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z);
        let d = ziel - x.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); x.yaw += d * Math.min(1, dt * (tempo > 0.3 ? 10 : 5));
        if (x.sperre > 0) x.sperre -= dt; if (x.stun > 0) x.stun -= dt; if (x.trickCd > 0) x.trickCd -= dt; if (x.jongl > 0) x.jongl -= dt;
        let dreh = 0; if (x.drehT > 0) { x.drehT -= dt; dreh = Math.PI * 2 * (1 - Math.max(0, x.drehT) / 0.5); }
        const f = x.fig; if (!f) return;
        // 10.12.2026: lebendiger – beim Laufen nach vorn lehnen, in Kurven in die Kurve; Torwart hechtet sichtbar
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
        x.marke.position.set(x.p.x, 0.035, x.p.z);
      };

      // ---------- Kamera: von der Seite ----------
      const _cp = new THREE.Vector3(), _ct = new THREE.Vector3();
      camera.position.set(-62, 15, ZM);
      const kamera = (dt) => {
        const bz = Math.max(ZA + 6, Math.min(ZB - 6, ball.p.z)), bx = ball.p.x;
        _cp.set(Math.max(X1 + 6, bx + 21), 14.5, bz + 1.5);
        _ct.set(bx - 1.5, 0, bz);
        camera.position.lerp(_cp, Math.min(1, dt * 2.4)); camZiel.lerp(_ct, Math.min(1, dt * 3)); camera.lookAt(camZiel);
      };

      // ---------- Eingabe ----------
      const schussRunter = () => {
        if (zustand !== 'spiel' && zustand !== 'neustart') return;
        if (ball.besitzer === ich) { if (!schussHalt) { schussHalt = { t0: zeit }; $('meter').hidden = false; } return; }
        if (ball.besitzer && ball.besitzer.team === 1) grätsche(ich);
      };
      const schussLos = () => {
        if (!schussHalt) return;
        const k = Math.min(1, (zeit - schussHalt.t0) / 0.9); schussHalt = null; $('meter').hidden = true;
        if (ball.besitzer !== ich) return;
        const zuTor = Math.abs(ich.p.z - tor(0));
        if (zuTor > 24) {   // weit weg: hoher Ball nach vorn statt Torschuss
          const r = richtung(input.state.move.x, input.state.move.y) || { x: 0, z: vor(0) };
          schiessen(ich, { x: ich.p.x + r.x * 20, z: ich.p.z + r.z * 20 }, 12 + k * 10, 3 + k * 4); return;
        }
        const r = richtung(input.state.move.x, input.state.move.y);
        const zielX = XM + (r ? Math.max(-1, Math.min(1, r.x * 2.2)) : (Math.random() < 0.5 ? -0.5 : 0.5)) * (PH - 0.6);
        schuss(ich, k, zielX);
        if (k > 0.9) msg('Zu viel Kraft?', '#ffd166', 0.6);
      };
      const passDruck = () => {
        if (zustand !== 'spiel' && zustand !== 'neustart') return;
        if (ball.besitzer === ich) { passen(ich, passZiel(ich)); return; }
        if (!ball.besitzer || ball.besitzer.team === 1) wechseln();
      };
      const tasten = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) schussRunter(); return; }
        if (e.code === 'KeyQ' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) passDruck(); return; }
        if (e.code === 'KeyR') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) steilpass(); return; }
        if (e.code === 'KeyT') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) trickDruck(); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { sprint = true; e.stopPropagation(); return; }
        if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyR', 'KeyT', 'KeyX', 'KeyH'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const tastenHoch = (e) => {
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); schussLos(); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { sprint = false; e.stopPropagation(); }
      };
      document.addEventListener('keydown', tasten, true); document.addEventListener('keyup', tastenHoch, true);
      const knopf = (k, runter, hoch) => { const b = K(k); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); runter(); }); if (hoch) { b.addEventListener('pointerup', (e) => { e.stopPropagation(); hoch(); }); b.addEventListener('pointercancel', () => hoch()); b.addEventListener('pointerleave', () => hoch()); } };
      knopf('schuss', schussRunter, schussLos); knopf('pass', passDruck); knopf('steil', steilpass); knopf('trick', trickDruck); knopf('sprint', () => { sprint = true; K('sprint').classList.add('an'); }, () => { sprint = false; K('sprint').classList.remove('an'); });
      K('weg').onclick = () => beenden();

      // ---------- Ende ----------
      const beenden = () => {
        if (!lauf) return;
        lauf = null; ende = true;
        document.removeEventListener('keydown', tasten, true); document.removeEventListener('keyup', tastenHoch, true);
        hud.remove(); root.classList.remove('sb-modus');
        scene.remove(ballMesh, ballSchatten, steuerPfeil, passPfeil); versteckeBall(false);
        for (const x of S) { scene.remove(x.marke); if (!x.eigen && x.fig) scene.remove(x.fig.group); }
        steuerung.fremd = false; steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        fertig({ wir: stand[0], die: stand[1], sieg: stand[0] > stand[1], unentschieden: stand[0] === stand[1], ...statistik });
      };

      // ---------- Jedes Bild ----------
      tafel(); stilAnzeige(); aufstellen(0);
      nach(1.5, () => msg('Käfig: Bande nutzen · T = Trick · wer zuerst 5 Tore hat, gewinnt', '#fff', 2.6));
      lauf = {
        stand: () => ({ wir: stand[0], die: stand[1], zustand, uhr: Math.ceil(uhr), ichEigen: ich === eigen, ballBei: ball.besitzer ? (ball.besitzer === ich ? 'ich' : (ball.besitzer.team === 0 ? 'blau' : 'rot') + (ball.besitzer.rolle === 'tw' ? '-tw' : '')) : 'frei' }),
        S, ball, get ich() { return ich; }, beenden,
        tick: (dt) => {
          dt = Math.min(dt, 0.05); zeit += dt;
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          if (zustand === 'anstoss') { pause -= dt; if (pause <= 0) zustand = 'spiel'; }
          for (const t of [0, 1]) if (flow[t] > 0) { flow[t] -= dt; if (flow[t] <= 0) { flow[t] = 0; if (t === 0) msg('Flow vorbei', '#cfe8ff', 0.8); } if (t === 0) stilAnzeige(); }
          if (zustand === 'spiel') {
            uhr -= dt;
            if (uhr <= 0 && !ende) { ende = true; zustand = 'ende'; ton('f5_pfiff'); msg(stand[0] > stand[1] ? 'Abpfiff – gewonnen! ' + stand[0] + ':' + stand[1] : stand[0] === stand[1] ? 'Abpfiff – unentschieden ' + stand[0] + ':' + stand[1] : 'Abpfiff – ' + stand[0] + ':' + stand[1], '#f2b134', 3); nach(3.2, beenden); }
          }
          const laeuftSpiel = zustand === 'spiel';
          // Abwehr: automatisch zur Person wechseln, die viel näher am Ball ist
          if (laeuftSpiel && (!ball.besitzer || ball.besitzer.team === 1)) { const n = feld(0).sort((a, b) => d2(a.p, ball.p) - d2(b.p, ball.p))[0]; if (n && n !== ich && d2(n.p, ball.p) + 5 < d2(ich.p, ball.p)) ich = n; }
          const st = input.state, r = richtung(st.move.x, st.move.y);
          for (const x of S) {
            let z = null;
            if (laeuftSpiel) {
              if (x === ich) z = r ? { x: x.p.x + r.x * 3, z: x.p.z + r.z * 3, tempo: (sprint ? 6.6 : 5.0) * Math.max(0.45, r.s) }
                : ball.passAn === x && ball.passZiel ? { x: ball.passZiel.x, z: ball.passZiel.z, tempo: 5.6 } : null;   // dem Pass entgegen
              else z = zielFuer(x, dt);
            }
            bewege(x, z, dt);
          }
          trennen();
          if (schussHalt) { const k = Math.min(1, (zeit - schussHalt.t0) / 0.9); $('fill').style.height = (k * 100) + '%'; $('fill').classList.toggle('ok', k > 0.45 && k < 0.85); if (zeit - schussHalt.t0 > 1.4) schussLos(); }
          if (laeuftSpiel) ballTick(dt);
          for (const x of S) zeichne(x, dt);
          steuerung.pos.x = eigen.p.x; steuerung.pos.z = eigen.p.z;
          ballMesh.position.copy(ball.p); ballMesh.rotation.x += Math.hypot(ball.v.x, ball.v.z) * dt * 4;
          ballSchatten.position.set(ball.p.x, 0.03, ball.p.z);
          steuerPfeil.position.set(ich.p.x, 2.35 + Math.sin(zeit * 5) * 0.06, ich.p.z);
          passPfeil.visible = ball.besitzer === ich && laeuftSpiel;
          if (passPfeil.visible) { const z = passZiel(ich); if (z) passPfeil.position.set(z.p.x, 2.2, z.p.z); else passPfeil.visible = false; }
          const m = Math.max(0, Math.floor(uhr / 60)), s = Math.max(0, Math.floor(uhr % 60));
          $('uhr').textContent = m + ':' + (s < 10 ? '0' : '') + s;
          knoepfe();
          kamera(dt);
        },
      };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; } };
}
