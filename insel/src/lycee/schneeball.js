// Schneeballschlacht im Hof (Auftrag 8.12.2026: „freischaltbare Aktivitäten, z. B. Schneeballschlacht, mit Jetons“).
// 90 Sekunden, du gegen drei aus der Klasse auf dem Basketballplatz. Laufen wie immer (Joystick/WASD), „Werfen“ halten =
// weiter werfen, loslassen = Wurf auf das nächste Gegenüber vor dir. Die anderen weichen aus und werfen zurück – in Bewegung
// bleiben hilft. Gezählt: deine Treffer und wie oft du getroffen wurdest. Ein Treffer = Schnee spritzt, die Figur zuckt.
import * as THREE from 'three';
import { wucht } from './wucht.js';

export function createSchneeball({ scene, steuerung, input, ui, ton = () => {}, vib = () => {}, holeFigur = async () => null }) {
  const X0 = 21.5, X1 = 36.5, Z0 = 7, Z1 = 21, MITTE = 14.6, G = 9.81;
  const kugelGeo = new THREE.SphereGeometry(0.1, 10, 8), kugelMat = new THREE.MeshLambertMaterial({ color: '#f7fbff' });
  const flockeGeo = new THREE.SphereGeometry(0.04, 6, 4);
  let lauf = null;
  function spiel({ gegner = [{ id: 'ben', name: 'Ben' }, { id: 'ayla', name: 'Ayla' }, { id: 'dario', name: 'Dario' }], sek = 90 } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (ok) => {
      const leute = [];
      for (let i = 0; i < gegner.length; i++) {
        const f = await holeFigur(gegner[i].id); if (!f) continue;
        scene.add(f.group); f.group.visible = true;
        const p = new THREE.Vector3(X0 + 2 + i * 5.5, 0, MITTE + 3 + (i % 2) * 2);
        f.group.position.copy(p); f.spiele('Idle');
        leute.push({ f, name: gegner[i].name, p, ziel: p.clone(), wurfT: 1.5 + i * 0.9 + Math.random(), zuck: 0, getroffen: 0, anim: '' });
      }
      steuerung.teleport((X0 + X1) / 2, MITTE - 4.5, 0); steuerung.frei = true;
      const L = lauf = { leute, kugeln: [], flocken: [], rest: sek, treffer: 0, getroffen: 0, wuerfe: 0, halten: null, t: 0, aus: 0 };
      L.ende = () => {
        if (!lauf) return; lauf = null;
        for (const k of L.kugeln) scene.remove(k.m); for (const s of L.flocken) scene.remove(s.m);
        for (const x of leute) scene.remove(x.f.group);
        steuerung.frei = true; ui.skate(null); input.release('jump');
        ok({ treffer: L.treffer, getroffen: L.getroffen, wuerfe: L.wuerfe });
      };
      ui.skate({ kopf: '❄️ Schneeballschlacht', punkte: 0, einheit: ['Treffer', 'Treffer'], ohneTricks: true, minispiel: 'Werfen (halten)', weg: L.ende, rest: sek,
        ziel: 'Laufen wie immer · „Werfen“ halten = weiter, loslassen = Wurf · in Bewegung bleiben!', trick: 'Los! Die anderen stehen auf der anderen Seite.' });
    });
  }
  function spritzer(p) {
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(flockeGeo, kugelMat); m.position.copy(p); scene.add(m);
      lauf.flocken.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 2.5, (Math.random() - 0.5) * 3), t: 0 });
    }
  }
  function werfen(von, ziel, kraft, wer, fehler) {
    // Flugzeit nach Entfernung; Ziel etwas vorhalten (wohin läuft das Gegenüber?) plus Streuung
    const start = new THREE.Vector3(von.x, 1.55, von.z);
    const d = Math.hypot(ziel.x - start.x, ziel.z - start.z), T = 0.45 + d * 0.045 / Math.max(0.6, kraft);
    const zx = ziel.x + (ziel.vx || 0) * T + (Math.random() - 0.5) * fehler, zz = ziel.z + (ziel.vz || 0) * T + (Math.random() - 0.5) * fehler, zy = 1.1;
    const v = new THREE.Vector3((zx - start.x) / T, (zy - start.y + 0.5 * G * T * T) / T, (zz - start.z) / T);
    const m = new THREE.Mesh(kugelGeo, kugelMat); m.position.copy(start); scene.add(m);
    lauf.kugeln.push({ m, p: start, v, wer, t: 0 });
  }
  let pAlt = null;
  function tick(dt) {
    const L = lauf; if (!L) return;
    dt = Math.min(dt, 0.05); L.t += dt;
    const I = input.state, pos = steuerung.pos;
    const pv = pAlt ? { vx: (pos.x - pAlt.x) / dt, vz: (pos.z - pAlt.z) / dt } : { vx: 0, vz: 0 }; pAlt = { x: pos.x, z: pos.z };
    if (L.rest > 0) {
      L.rest -= dt; if (Math.ceil(L.rest + dt) !== Math.ceil(L.rest)) ui.skate({ rest: Math.max(0, L.rest) });
      // Werfen: halten = weiter (Kraft), loslassen = Wurf auf das nächste Gegenüber vor dir
      if (I.jumpHeld) { if (!L.halten) L.halten = { t: 0 }; L.halten.t += dt; }
      else if (L.halten) {
        const kraft = Math.min(1.4, 0.7 + L.halten.t * 0.9); L.halten = null;
        const fx = Math.sin(steuerung.yaw), fz = Math.cos(steuerung.yaw);
        let best = null, bw = 1e9;
        for (const x of L.leute) { const dx = x.p.x - pos.x, dz = x.p.z - pos.z, d = Math.hypot(dx, dz), vor = (dx * fx + dz * fz) / (d || 1); const w = d * (2 - vor); if (vor > 0.2 && w < bw) { bw = w; best = x; } }
        const ziel = best ? { x: best.p.x, z: best.p.z, vx: best.vx || 0, vz: best.vz || 0 } : { x: pos.x + fx * 10 * kraft, z: pos.z + fz * 10 * kraft };
        const d = Math.hypot(ziel.x - pos.x, ziel.z - pos.z), passt = Math.abs(kraft - (0.6 + d / 14)) < 0.25;   // passende Kraft = genauer
        werfen(pos, ziel, kraft, 'ich', passt ? 0.5 : 1.6); L.wuerfe++; ton('klack');
        if (steuerung.figur && steuerung.figur.spiele) steuerung.figur.spiele('Interact', { tempo: 1.6 });
      }
      // Die anderen: weichen aus, halten Abstand, werfen zurück
      for (const x of L.leute) {
        if (x.zuck > 0) x.zuck -= dt;
        const d = Math.hypot(x.ziel.x - x.p.x, x.ziel.z - x.p.z);
        if (d < 0.3 || Math.random() < dt * 0.4) x.ziel.set(THREE.MathUtils.clamp(pos.x + (Math.random() - 0.5) * 10, X0 + 0.5, X1 - 0.5), 0, THREE.MathUtils.clamp(MITTE + 1.5 + Math.random() * 5, MITTE + 1, Z1 - 0.5));
        const nah = L.kugeln.find((k) => k.wer === 'ich' && k.p.distanceTo(x.p) < 3.2 && Math.random() < 0.25);
        if (nah) x.ziel.x = THREE.MathUtils.clamp(x.p.x + (x.p.x > nah.p.x ? 2.5 : -2.5), X0 + 0.5, X1 - 0.5);   // ausweichen
        const tempo = x.zuck > 0 ? 0 : 3.2, dx = x.ziel.x - x.p.x, dz = x.ziel.z - x.p.z, dd = Math.hypot(dx, dz) || 1;
        const sx = dd > 0.2 ? dx / dd * tempo : 0, sz = dd > 0.2 ? dz / dd * tempo : 0;
        x.p.x += sx * dt; x.p.z += sz * dt; x.vx = sx; x.vz = sz;
        x.wurfT -= dt;
        if (x.wurfT <= 0 && x.zuck <= 0) { x.wurfT = 2.2 + Math.random() * 1.8; werfen(x.p, { x: pos.x, z: pos.z, vx: pv.vx * 0.6, vz: pv.vz * 0.6 }, 1, 'die', 1.3); x.f.spiele('Interact', { einmal: true, tempo: 1.5 }); x.anim = 'wurf'; x.wurfAnim = 0.6; }
        if (x.wurfAnim > 0) x.wurfAnim -= dt;
        else { const a = x.zuck > 0 ? 'Idle' : dd > 0.2 ? 'Run' : 'Idle'; if (a !== x.anim) { x.f.spiele(a); x.anim = a; } }
        x.f.group.position.set(x.p.x, 0, x.p.z);
        x.f.group.rotation.y = Math.atan2(pos.x - x.p.x, pos.z - x.p.z);
        if (x.f.update) x.f.update(dt);
      }
    }
    // Kugeln fliegen
    for (const k of L.kugeln) {
      k.t += dt; k.v.y -= G * dt; k.p.addScaledVector(k.v, dt); k.m.position.copy(k.p);
      if (k.wer === 'ich') {
        for (const x of L.leute) if (!k.weg && Math.hypot(k.p.x - x.p.x, k.p.z - x.p.z) < 0.45 && k.p.y > 0.2 && k.p.y < 1.9) {
          k.weg = true; L.treffer++; x.getroffen++; x.zuck = 0.6; x.f.spiele('HitRecieve', { einmal: true }); x.anim = 'hit'; spritzer(k.p); ton('pling'); vib(15); wucht.treffer(k.p, 0.65, { farbe: '#e8f4ff', farben: ['#ffffff', '#dcecff'], n: 26 });
          ui.skate({ punkte: L.treffer, trick: '❄️ ' + x.name + ' getroffen!' });
        }
      } else if (!k.weg && Math.hypot(k.p.x - pos.x, k.p.z - pos.z) < 0.45 && k.p.y > 0.2 && k.p.y < 1.9) {
        k.weg = true; L.getroffen++; spritzer(k.p); ton('klack'); vib([20, 30]); wucht.stoss(0.7); wucht.glanz('#dcecff');
        ui.skate({ trick: '💥 Erwischt! (' + L.getroffen + '×) – bleib in Bewegung' });
      }
      if (k.p.y < 0.05) { k.weg = true; if (k.t > 0.1) spritzer(k.p); }
    }
    L.kugeln = L.kugeln.filter((k) => { if (k.weg) scene.remove(k.m); return !k.weg; });
    for (const s of L.flocken) { s.t += dt; s.v.y -= G * dt; s.m.position.addScaledVector(s.v, dt); if (s.m.position.y < 0.02) s.t = 9; }
    L.flocken = L.flocken.filter((s) => { if (s.t > 0.9) { scene.remove(s.m); return false; } return true; });
    if (L.rest <= 0) {
      if (!L.aus) { L.aus = L.t; ui.skate({ trick: '⏱ Schluss! ' + L.treffer + ' Treffer · ' + L.getroffen + '× erwischt' }); for (const x of L.leute) x.f.spiele('Jubeln', { einmal: true }); }
      else if (L.t - L.aus > 2.5) L.ende();
    }
  }
  return { spiel, tick, aktiv: () => !!lauf, beenden: () => { if (lauf) lauf.ende(); } };
}
