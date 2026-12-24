// Elfmeterschießen auf dem Stade Annexe. Fünf Schüsse gegen eine Torhüterin oder einen Torhüter aus der Klasse.
// Neu (Auftrag 10.12.2026, „wie FIFA“): Zielen mit Joystick/Pfeiltasten in Seite UND Höhe, Schuss halten = Kraftbalken mit
// grüner Zone (Timing). Loslassen in der grünen Zone = genau; zu früh = schwach und ungenau, zu spät = drüber oder daneben.
// Die Torhüterin / der Torhüter liest dich: merkt sich deine Lieblingsecke, hechtet sichtbar und hält, was sie erreicht.
// Nur die Ecken oben (Winkel) und harte, genaue Schüsse knapp am Pfosten sind kaum zu halten.
import * as THREE from 'three';
import { wucht } from './wucht.js';

export function createElfmeter({ scene, camera = null, steuerung, input, ui, ton = () => {}, vib = () => {}, holeFigur = async () => null, versteckeBall = () => {}, onSchuss = () => {}, onTor = () => {} }) {
  const XM = -86, TORZ = 10, PUNKT = -1, R = 0.11, BODEN = 0.05, PH = 3.66, LATTE = 2.44;
  const GRUEN = [0.58, 0.8];   // grüne Zone im Kraftbalken
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 16, 12), new THREE.MeshLambertMaterial({ color: '#f4f4f0' })); ball.visible = false; ball.name = 'elfmeterball'; scene.add(ball);
  const ziel = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 24), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  ziel.visible = false; scene.add(ziel);
  // Tornetze hinter beiden Toren des Käfigs
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    const P = [], U = [], q = (a, b, d, e, w, h) => { for (const [v, u, k] of [[a, 0, 0], [b, w, 0], [d, w, h], [a, 0, 0], [d, w, h], [e, 0, h]]) { P.push(...v); U.push(u / 0.16, k / 0.16); } };
    for (const [z, s] of [[TORZ, 1], [-26, -1]]) { const l = XM - PH, r = XM + PH, o = z + s * 0.75, u = z + s * 1.15; q([l, 0.05, u], [r, 0.05, u], [r, LATTE, o], [l, LATTE, o], 7.3, 2.4); q([l, LATTE, z], [r, LATTE, z], [r, LATTE, o], [l, LATTE, o], 7.3, 0.75); for (const x of [l, r]) q([x, 0.05, z], [x, 0.05, u], [x, LATTE, o], [x, LATTE, z], 1, 2.4); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const netz = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, color: '#eef2f6' })); netz.name = 'tornetz'; scene.add(netz); }
  // Kraftbalken (eigene Anzeige, unten in der Mitte)
  let leiste = null;
  const balken = (an) => {
    if (!leiste && typeof document !== 'undefined') {
      leiste = document.createElement('div'); leiste.className = 'ly-elf'; leiste.hidden = true;
      leiste.innerHTML = '<span class="ly-elf-wort">Kraft</span><div class="ly-elf-bar"><i class="zone" style="left:' + GRUEN[0] / 1.2 * 100 + '%;width:' + (GRUEN[1] - GRUEN[0]) / 1.2 * 100 + '%"></i><i class="fill"></i></div><span class="ly-elf-tipp"></span>';
      (document.getElementById('ly-root') || document.body).appendChild(leiste);
    }
    if (leiste) leiste.hidden = !an;
  };
  const balkenWert = (k, urteil) => {
    if (!leiste) return;
    leiste.querySelector('.fill').style.width = Math.min(100, k / 1.2 * 100) + '%';
    leiste.classList.toggle('gruen', k >= GRUEN[0] && k <= GRUEN[1]);
    leiste.classList.toggle('rot', k > GRUEN[1]);
    if (urteil) leiste.querySelector('.ly-elf-tipp').textContent = urteil;
  };
  // Anzeigetafel wie bei den anderen Sportarten: fünf Schüsse als Punkte
  let tafel = null;
  const tafelBau = (name) => { const r = typeof document !== 'undefined' && (document.getElementById('ly-root') || document.body); if (!r) return; tafel = document.createElement('div'); tafel.className = 'sb ly-elf-tafel'; tafel.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>Du</b><span data-e="t">0</span></div><div class="sb-mitte ly-elf-serie">' + '<i></i>'.repeat(5) + '</div><div class="sb-t die"><span data-e="g">0</span><b data-e="n"></b></div></div>'; tafel.querySelector('[data-e="n"]').textContent = name; r.appendChild(tafel); r.classList.add('ly-elfmodus'); };
  const tafelStand = (L, art) => { if (!tafel) return; tafel.querySelector('[data-e="t"]').textContent = L.tore; tafel.querySelector('[data-e="g"]').textContent = L.schuss - L.tore; const p = tafel.querySelectorAll('.ly-elf-serie i'); if (art && p[L.schuss - 1]) p[L.schuss - 1].className = art; p.forEach((x, i) => x.classList.toggle('dran', !art && i === L.schuss)); };
  const tafelWeg = () => { if (tafel) { tafel.remove(); tafel = null; (document.getElementById('ly-root') || document.body).classList.remove('ly-elfmodus'); } };
  // Fernseh-Kamera hinter der Schulter: ruhig beim Zielen, fährt beim Schuss mit, dichter am Tor bei der Entscheidung
  const _k = new THREE.Vector3(), _b = new THREE.Vector3(), blick = new THREE.Vector3(XM, 1.2, TORZ); let fov0 = 0;
  const kamera = (L, dt, sofort) => { if (!camera) return; const flug = L.phase === 'flug' || L.phase === 'pause', hoch = camera.aspect < 1;
    if (flug) { _k.set(XM + 1.5, 1.45, PUNKT + (hoch ? 0.6 : 2.4)); _b.set(XM + (L.p.x - XM) * 0.45, 1.0 + L.p.y * 0.25, TORZ); } else { const z = L.gedrueckt && !steuerung.wenigBewegung ? L.kraft * 0.35 : 0; _k.set(XM + (hoch ? 0.85 : 1.25), 1.95 - z * 0.2, PUNKT - (hoch ? 5.6 : 4.7) + z); _b.set(XM + (L.zx - XM) * 0.18, 1.15, TORZ); }
    const u = sofort || steuerung.wenigBewegung ? 1 : Math.min(1, dt * (flug ? 3.2 : 4)); camera.position.lerp(_k, u); blick.lerp(_b, u); camera.lookAt(blick); };
  let lauf = null;
  function spiel({ keeperId = 'ben', keeperName = 'Ben', rekord = 0 } = {}) {
    return new Promise(async (ok) => {
      const k = await holeFigur(keeperId);
      if (k) { scene.add(k.group); k.group.position.set(XM, 0, TORZ - 0.4); k.group.rotation.set(0, Math.PI, 0); k.spiele('Idle'); }
      versteckeBall(true);
      steuerung.teleport(XM, PUNKT - 1.4, 0); steuerung.frei = false; if (camera) { steuerung.kameraAus = true; fov0 = camera.fov; camera.fov = camera.aspect < 1 ? 58 : 44; camera.updateProjectionMatrix(); } tafelBau(keeperName);
      const L = lauf = { k, keeperName, schuss: 0, tore: 0, zx: XM, zy: 0.8, kraft: 0, phase: 'zielen', t: 0, v: new THREE.Vector3(), p: new THREE.Vector3(), sprung: 0, hoch: 0, rekord, ecken: [], gedrueckt: false };
      const neu = () => {
        L.p.set(XM, BODEN + R, PUNKT); L.v.set(0, 0, 0); L.zx = XM + (Math.random() - 0.5) * 1.2; L.zy = 0.7; L.kraft = 0; L.phase = 'zielen'; L.t = 0; L.sprung = 0; L.hoch = 0; L.gedrueckt = false;
        if (L.k) { L.k.group.position.set(XM, 0, TORZ - 0.4); L.k.group.rotation.set(0, Math.PI, 0); L.k.spiele('Idle'); }
        ball.position.copy(L.p); ball.visible = true; ziel.visible = true; balken(true); balkenWert(0, 'Zielen, dann Schuss halten und im grünen Feld loslassen');
      };
      L.ende = () => {
        if (!lauf) return; lauf = null; tafelWeg(); if (camera) { steuerung.kameraAus = false; camera.fov = camera.userData.baseFov || fov0; camera.updateProjectionMatrix(); } ball.visible = false; ziel.visible = false; balken(false); if (k) scene.remove(k.group);
        versteckeBall(false); steuerung.frei = true; ui.skate(null); input.release('jump'); ok({ tore: L.tore, schuss: L.schuss });
      };
      L.neu = () => { neu(); tafelStand(L); }; L.neu(); kamera(L, 0, true);
      ui.skate({ kopf: '⚽ Elfmeter gegen ' + keeperName, punkte: 0, ohneTricks: true, minispiel: 'Schuss (halten)', einheit: ['Tor', 'Tore'], weg: L.ende,
        ziel: 'Joystick/Pfeile: zielen, auch hoch und tief · Schuss halten, im grünen Feld loslassen' + (rekord ? ' · Rekord ' + rekord + '/5' : ''), trick: 'Schuss 1 von 5' });
    });
  }
  // Wohin springt die Torhüterin? Sie merkt sich deine Ecken: je öfter du eine Seite nimmst, desto eher wartet sie dort.
  function torwartLiest(L, seite) {
    const n = L.ecken.length, anz = (s) => L.ecken.filter((e) => e === s).length;
    const p = n ? { '-1': 0.15 + 0.6 * anz(-1) / n, 0: 0.1 + 0.4 * anz(0) / n, 1: 0.15 + 0.6 * anz(1) / n } : { '-1': 0.4, 0: 0.2, 1: 0.4 };
    p[String(seite)] += 0.12;   // sie sieht ein bisschen am Anlauf, wohin es geht
    let r = Math.random() * (p['-1'] + p['0'] + p['1']);
    if ((r -= p['-1']) < 0) return -1;
    if ((r -= p['0']) < 0) return 0;
    return 1;
  }
  function schiessen(L) {
    const k = L.kraft;
    // Timing: grün = genau; zu früh = schwach und streut; zu spät = hoch und streut stark
    let fehler = 0, urteil = 'Perfekt getroffen!';
    if (k < GRUEN[0]) { fehler = (GRUEN[0] - k) * 1.6; urteil = 'Zu früh losgelassen'; }
    else if (k > GRUEN[1]) { fehler = (k - GRUEN[1]) * 3.2; urteil = k >= 1.2 ? 'Viel zu lange gehalten' : 'Zu spät losgelassen'; }
    balkenWert(k, urteil);
    const zx = L.zx + (Math.random() - 0.5) * 2 * fehler * 1.6;
    const zy = L.zy + (k > GRUEN[1] ? fehler * 1.6 : (Math.random() - 0.5) * fehler);
    const tempo = THREE.MathUtils.clamp(k, 0.35, 1.05);
    L.hart = k >= GRUEN[0] && k <= GRUEN[1] && tempo > 0.7;
    const dz = TORZ - L.p.z, T = 0.78 - tempo * 0.38;
    L.v.set((zx - L.p.x) / T, (zy - L.p.y + 0.5 * 9.8 * T * T) / T, dz / T);
    L.phase = 'flug'; L.t = 0; L.angesprungen = false; ton('klack'); vib(20); wucht.treffer(L.p, 0.3 + 0.35 * tempo, { farbe: '#fff3cf', n: 10, stopp: 0.05 }); wucht.staub({ x: L.p.x, y: 0.06, z: L.p.z }, 0.5, '#cfe0b8'); ziel.visible = false; onSchuss();
    const seite = Math.abs(L.zx - XM) < 0.9 ? 0 : Math.sign(L.zx - XM);
    L.sprung = torwartLiest(L, seite);
    L.ecken.push(seite);
    L.hoch = L.zy > 1.4 && Math.random() < 0.6 ? 1 : 0;
    if (tempo < 0.5 && Math.random() < 0.7) L.sprung = seite;   // zu schwache Schüsse sieht sie kommen
  }
  function tick(dt) {
    const L = lauf; if (!L) return;
    dt = Math.min(dt, 0.05); L.t += dt; kamera(L, dt);
    const I = input.state;
    if (L.phase === 'zielen') {
      if (!L.gedrueckt) {   // zielen, solange man noch keine Kraft aufbaut
        L.zx = THREE.MathUtils.clamp(L.zx - (I.move.x || 0) * dt * 2.6, XM - PH + 0.25, XM + PH - 0.25);   // links/rechts aus Sicht der Spielfigur
        L.zy = THREE.MathUtils.clamp(L.zy + (I.move.y || 0) * dt * 1.6, 0.2, LATTE - 0.2);
      }
      if (I.jumpHeld) { L.gedrueckt = true; L.kraft = Math.min(1.2, L.kraft + dt * 1.25); balkenWert(L.kraft); if (L.kraft >= 1.2) schiessen(L); }
      else if (L.gedrueckt && L.kraft > 0.05) schiessen(L);
      ziel.position.set(L.zx, L.zy, TORZ + 0.02); ziel.rotation.y = Math.PI; ziel.scale.setScalar(1 + Math.sin(L.t * 6) * 0.08);
      return;
    }
    if (L.phase === 'flug') {
      L.v.y -= 9.8 * dt; L.p.addScaledVector(L.v, dt); ball.position.copy(L.p); ball.rotation.x += dt * 14;
      // Hechtsprung: kurz reagieren, dann seitlich fliegen, kippen und dabei hochkommen
      if (L.k) {
        const g = L.k.group, tr = Math.max(0, L.t - 0.14), f = Math.min(1, tr / 0.42);
        if (L.sprung) {
          g.position.x = XM + L.sprung * Math.min(2.55, tr * 6.2);
          g.position.y = Math.sin(f * Math.PI) * (0.35 + L.hoch * 0.45);
          g.rotation.z = -L.sprung * f * 1.25;
          if (tr > 0 && !L.angesprungen) { L.angesprungen = true; L.k.spiele('Run'); }
        } else if (L.hoch) g.position.y = Math.sin(f * Math.PI) * 0.55;
      }
      if (L.p.z >= TORZ - 0.35) {
        const kx = L.k ? L.k.group.position.x : XM, bx = L.p.x, by = L.p.y, abMitte = Math.abs(bx - XM);
        const winkel = abMitte > PH - 0.75 && by > 1.55;          // oben in der Ecke: unhaltbar
        const reichweiteX = L.sprung ? 0.95 : 0.75, reichweiteY = (L.sprung ? 1.65 : 1.95) + L.hoch * 0.4;
        const gehalten = !winkel && Math.abs(kx - bx) < reichweiteX && by < reichweiteY && !(L.hart && abMitte > PH - 0.6);
        const drin = !gehalten && abMitte < PH - R && by < LATTE - R && by > 0;
        const pfosten = !drin && !gehalten && Math.abs(abMitte - PH) < 0.2 && by < LATTE;
        L.schuss++;
        if (drin) { L.tore++; ton('melodie2'); vib([20, 30, 20]); onTor(); wucht.treffer(L.p, winkel ? 1 : 0.8, { farbe: '#ffe08a', gross: 1.6, n: 28, farben: ['#ffe08a', '#7fc4ff', '#ffffff', '#7CFC9A'] }); wucht.glanz('#ffd166'); } else { ton('klack'); if (gehalten || pfosten) wucht.treffer(L.p, gehalten ? 0.6 : 0.7, { farbe: gehalten ? '#9fd0ff' : '#ffffff' }); }
        const text = drin ? (winkel ? '🎯 Traumtor in den Winkel!' : '⚽ TOR!') : gehalten ? '🧤 Gehalten! ' + L.keeperName + ' hat dich gelesen.' : pfosten ? '🥅 Pfosten!' : by >= LATTE - R ? '⬆️ Drüber! Früher loslassen.' : '↔️ Daneben!';
        tafelStand(L, drin ? 'tor' : 'nein');
        ui.skate({ punkte: L.tore, trick: text + ' · ' + L.tore + '/' + L.schuss });
        if (L.k) L.k.spiele(gehalten ? 'Jubeln' : 'Idle', { einmal: true });
        L.phase = 'pause'; L.t = 0;
        if (gehalten) L.v.set(-L.v.x * 0.2, 1.5, -3);   // Ball prallt zurück
        else if (drin) L.v.multiplyScalar(0.1);
        else if (pfosten) L.v.set(-L.v.x * 0.5, L.v.y * 0.3, -L.v.z * 0.35);
      }
      return;
    }
    if (L.phase === 'pause') {
      if (L.p.y > BODEN + R + 0.001 || L.v.lengthSq() > 0.04) {
        L.v.y -= 9.8 * dt; L.p.addScaledVector(L.v, dt);
        if (L.p.y < BODEN + R) { L.p.y = BODEN + R; L.v.y = Math.abs(L.v.y) * 0.4; L.v.x *= 0.8; L.v.z *= 0.8; }
        ball.position.copy(L.p);
      }
      if (L.k) { const g = L.k.group; g.position.y = Math.max(0, g.position.y - dt * 1.5); g.rotation.z *= Math.max(0, 1 - dt * 2); }
      if (L.t > 1.8) {
        if (L.schuss >= 5) { const t = L.tore; balken(false); ui.skate({ trick: t >= 4 ? '🏆 ' + t + ' von 5 – stark!' : t >= 2 ? t + ' von 5 – gut gespielt.' : t + ' von 5 – nächstes Mal!' }); L.phase = 'aus'; L.t = 0; }
        else { L.neu(); ui.skate({ trick: 'Schuss ' + (L.schuss + 1) + ' von 5' }); }
      }
      return;
    }
    if (L.phase === 'aus' && L.t > 2.4) L.ende();
  }
  return { spiel, tick, aktiv: () => !!lauf, beenden: () => { if (lauf) lauf.ende(); } };
}
