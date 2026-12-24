// Annexe Junglinster – Ballrunde im Hof: drei Jugendliche halten einen Fußball hoch, man stellt sich dazu.
// Ein Knopf, eine Regel: Der Ring um die eigenen Füße zieht sich zusammen. Trifft er den festen Kreis, tippen.
// Genau = zwei Punkte und ein Trick, fast genau = ein Punkt, verpasst = Ball unten, sofort die nächste Runde.
// Auch ohne Mitspielen spielt die Gruppe weiter (nur in der Nähe gerechnet). Der Ball fliegt eine echte Wurfparabel.
import * as THREE from 'three';

export const BALLRUNDE = { x: -8.6, z: 10.4, r: 1.95 };
const PERFEKT = 0.1, GUT = 0.24, G = 9.8, BALL_R = 0.11;
const TRICKS = ['Hacke!', 'Knie!', 'Kopfball!', 'Volley!', 'Außenrist!'];

export function createBallrunde({ scene, camera, steuerung, input, ui, leute, ton = () => {}, vib = () => {}, tritt = () => {}, jubel = () => {} }) {
  const { x: CX, z: CZ, r: R } = BALLRUNDE;
  // vier Plätze im Kreis; Platz 0 gehört der Spielfigur (Norden, Blick in den Hof)
  const PLATZ = [0, 1, 2, 3].map((i) => { const a = Math.PI + i * Math.PI / 2; return { x: CX + Math.sin(a) * R, z: CZ + Math.cos(a) * R, yaw: a + Math.PI }; });
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
  { const g = cv.getContext('2d'); g.fillStyle = '#f7f7f2'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#e8453c'; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 14, 64); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 16, 12), new THREE.MeshLambertMaterial({ map: tex })); ball.castShadow = true; ball.name = 'rundenball'; scene.add(ball);
  const schatten = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false })); schatten.rotation.x = -Math.PI / 2; scene.add(schatten);
  const ringMat = (f, o) => new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
  const fest = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.54, 40), ringMat('#1f2a3d', 0.9)); fest.rotation.x = -Math.PI / 2; fest.visible = false; fest.renderOrder = 2; scene.add(fest);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.05, 48), ringMat('#ffb703', 0.95)); ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 3; scene.add(ring);

  const p = new THREE.Vector3(CX, 1, CZ), v = new THREE.Vector3();
  let flug = null, unten = 0, lauf = null, taste = true, tippen = false;
  const fuss = (i) => { const q = PLATZ[i], k = 0.4; return new THREE.Vector3(q.x + (CX - q.x) / R * k, 0.55, q.z + (CZ - q.z) / R * k); };
  const kicke = (von, an, T) => {
    const s = fuss(von), z = fuss(an); p.copy(s);
    v.set((z.x - s.x) / T, (z.y - s.y + 0.5 * G * T * T) / T, (z.z - s.z) / T);
    flug = { von, an, T, t: 0 };
  };
  const waehle = (von) => {   // wer bekommt den Ball? Mitspielen heißt: jeder zweite Ball kommt zu dir
    if (lauf && von !== 0 && (lauf.ohne >= 2 || Math.random() < 0.5)) { lauf.ohne = 0; return 0; }
    if (lauf) lauf.ohne++;
    const w = [1, 2, 3].filter((i) => i !== von); return w[Math.floor(Math.random() * w.length)];
  };
  const dauer = () => (lauf ? Math.max(0.72, 1.18 - lauf.kette * 0.013) : 1.05 + Math.random() * 0.15);
  const figur = (i) => { const l = leute(); return l[i - 1] || null; };
  const trittVon = (i) => { const x = figur(i); if (!x) return; x.kickT = x.hopT = 0.45; if (x.f.namen.includes('Kick_Right')) x.f.spiele('Kick_Right', { einmal: true, tempo: 1.5, blende: 0.08 }); };

  function neueRunde() {
    if (lauf) { lauf.kette = 0; lauf.punkte = 0; lauf.ohne = 0; ui.skate({ punkte: 0 }); }
    unten = 0; kicke(1, 2, 1.1); trittVon(1);
  }
  function spiel({ rekord = 0 } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise((ok) => {
      const q = PLATZ[0];
      steuerung.teleport(q.x, q.z, q.yaw); steuerung.frei = false; steuerung.kameraAus = true;
      const L = lauf = { kette: 0, punkte: 0, best: 0, perfekt: 0, rekord, ohne: 0, runden: 0 };
      camera.position.set(CX - 1.5, 2.75, CZ - R - 3.0); camera.lookAt(CX + 0.1, 0.75, CZ + 0.5);
      taste = true; tippen = false;
      const finger = (e) => { if (!(e.target && e.target.closest && e.target.closest('button'))) tippen = true; };
      document.addEventListener('pointerdown', finger);
      L.ende = () => {
        if (!lauf) return; lauf = null; document.removeEventListener('pointerdown', finger);
        ring.visible = fest.visible = false; steuerung.frei = true; steuerung.kameraAus = false; ui.skate(null); input.release('jump');
        ok({ best: L.best, perfekt: L.perfekt, runden: L.runden });
      };
      ui.skate({ kopf: '⚽ Ballrunde', punkte: 0, einheit: ['Punkt', 'Punkte'], ohneTricks: true, minispiel: 'Kick', weg: L.ende,
        ziel: 'Tippen, wenn der gelbe Ring den Kreis an deinen Füßen trifft' + (rekord ? ' · Rekord ' + rekord : ''), trick: 'Ball darf nicht runter!' });
      neueRunde();
    });
  }
  function runter() {
    const L = lauf; flug = null; unten = 1.5; v.set(v.x * 0.35, 1.6, v.z * 0.35); ring.visible = false; ton('klack');
    if (!L) return;
    L.runden++; vib([20, 40]);
    const neu = L.punkte > L.rekord && L.punkte > 0;
    L.best = Math.max(L.best, L.punkte);
    ui.skate({ trick: neu ? '🏆 Neuer Rekord: ' + L.punkte + '! Weiter geht’s …' : 'Ball unten · ' + L.punkte + (L.punkte === 1 ? ' Punkt' : ' Punkte') + ' · Weiter geht’s …' });
    if (neu) { L.rekord = L.punkte; ton('melodie2'); jubel(); unten = 2.6; for (const x of leute()) { x.kickT = 2.2; x.f.spiele('Jubeln', { einmal: true }); } }
  }
  function getippt() {
    const L = lauf; if (!L || !flug || flug.an !== 0) return;
    const ab = Math.abs(flug.T - flug.t);
    if (ab > 0.42) return;                      // viel zu früh: zählt nicht als Fehler
    if (ab > GUT) { flug.verpasst = true; ui.skate({ trick: 'Zu früh!' }); return; }
    if (flug.verpasst) return;
    treffer(ab <= PERFEKT);
  }
  function treffer(genau) {
    const L = lauf; L.kette++; L.punkte += genau ? 2 : 1; if (genau) L.perfekt++;
    L.best = Math.max(L.best, L.punkte);
    tritt(); ton('kick'); vib(genau ? [12, 20, 12] : 12);
    ring.material.color.set(genau ? '#2ecc71' : '#ffb703');
    ui.skate({ punkte: L.punkte, combo: L.kette, trick: genau ? '🟢 ' + TRICKS[L.kette % TRICKS.length] + ' +2' : '+1', gross: genau ? '+2' : '+1', farbe: genau ? '#7CFC9A' : '#dff0ff' });
    kicke(0, waehle(0), dauer());
  }
  function tick(dt, an) {
    const leut = leute();
    const sicht = !!lauf || (an && leut.length === 3);
    if (ball.visible !== sicht) { ball.visible = sicht; schatten.visible = sicht; }
    if (!sicht) return;
    dt = Math.min(dt, 0.05);
    if (!flug && unten <= 0) neueRunde();
    // Knopf (Leertaste, E, Kick, Finger): nur der Druck zählt, nicht das Halten
    const I = input.state, jetzt = !!(I.jump || I.jumpHeld || I.action || I.actionHeld);
    if (lauf && ((jetzt && !taste) || tippen)) getippt();
    taste = jetzt; tippen = false;
    if (flug) {
      flug.t += dt; v.y -= G * dt; p.addScaledVector(v, dt);
      if (flug.an === 0 && lauf) {
        const rest = flug.T - flug.t, s = 0.5 + Math.max(0, rest) * 1.55;
        ring.visible = true; ring.scale.setScalar(s); if (rest > GUT) ring.material.color.set('#ffb703'); else if (rest <= PERFEKT) ring.material.color.set('#2ecc71');
        if (rest < -GUT || (flug.verpasst && rest < 0)) runter();
      } else {
        ring.visible = false;
        if (flug && flug.t >= flug.T) { const i = flug.an; trittVon(i); if (sichtNah()) ton('kick'); kicke(i, waehle(i), dauer()); }
      }
    } else {
      unten -= dt; v.y -= G * dt; p.addScaledVector(v, dt);
      if (p.y < BALL_R + 0.07) { p.y = BALL_R + 0.07; v.y = v.y < -0.8 ? -v.y * 0.5 : 0; v.x *= 0.9; v.z *= 0.9; }
    }
    ball.position.copy(p); ball.rotation.x += v.z * dt * 4; ball.rotation.z -= v.x * dt * 4;
    schatten.position.set(p.x, 0.085, p.z); schatten.scale.setScalar(Math.max(0.5, 1.15 - p.y * 0.2));
    if (lauf) { const q = PLATZ[0]; fest.visible = true; fest.position.set(q.x, 0.088, q.z); ring.position.set(q.x, 0.092, q.z); }
    // Die drei schauen dem Ball nach und stehen auf ihren Plätzen
    leut.forEach((x, i) => {
      const q = PLATZ[i + 1], g = x.f.group;
      if (x.hopT > 0) x.hopT -= dt;
      g.position.set(q.x, Math.sin(Math.max(0, x.hopT || 0) / 0.45 * Math.PI) * 0.09, q.z); x.p.set(q.x, 0, q.z); x.h.x = q.x; x.h.z = q.z;
      let d = Math.atan2(p.x - q.x, p.z - q.z) - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      const mitte = Math.atan2(CX - q.x, CZ - q.z); let e = g.rotation.y + d * Math.min(1, dt * 5) - mitte; e = Math.atan2(Math.sin(e), Math.cos(e)); g.rotation.y = mitte + Math.max(-0.7, Math.min(0.7, e));
      if (x.kickT > 0) { x.kickT -= dt; if (x.kickT <= 0) x.f.spiele('Idle', { blende: 0.2 }); }
    });
  }
  const sichtNah = () => Math.hypot(steuerung.pos.x - CX, steuerung.pos.z - CZ) < 9;
  return { spiel, tick, ball: p, aktiv: () => !!lauf, beenden: () => { if (lauf) lauf.ende(); }, test: { get flug() { return flug; }, get lauf() { return lauf; }, tippe: getippt } };
}
