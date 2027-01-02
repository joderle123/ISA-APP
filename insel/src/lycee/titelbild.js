// Annexe Junglinster – Startbild: ruhige Kamerafahrten über das Schulgelände und die Bühne für die Figurenwahl.
// Läuft nur, solange noch nicht gespielt wird. Bei „Weniger Bewegung“ bleibt die Kamera stehen.
import * as THREE from 'three';

// Einstellungen: von → nach (Kamera), Blick von → nach, Sekunden. Die Motive liegen rechts, links steht das Menü.
const FAHRTEN = [
  { a: [-19, 1.7, 25], b: [-12.5, 2.3, 27.5], va: [-14, 2.6, 0], vb: [-11, 2.9, 2], t: 13 },   // Brunnen, dahinter die Schule
  { a: [-40, 9.5, 46], b: [-26, 12.5, 50], va: [-14, 4, 0], vb: [-10, 3, -4], t: 14 },          // Überblick
  { a: [6, 1.5, 33], b: [12, 2.1, 30], va: [18, 2.0, 12], vb: [24, 2.2, 8], t: 12 },            // Basketballplatz
  { a: [-96.4, 1.1, 8.6], b: [-94, 1.7, 7.4], va: [-88, 1.3, -8], vb: [-86, 1.5, -10], t: 12 },   // Fußballkäfig
];
const weich = (u) => u * u * (3 - 2 * u);

export function createTitelbild({ scene, camera, lade, figuren, schatten, ruhig = () => false, root }) {
  const blende = document.createElement('div'); blende.className = 'ly-titelblende'; root.insertBefore(blende, root.children[1] || null);
  const P = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Vector3(), kam = new THREE.Vector3(), ziel = new THREE.Vector3();
  let erste = true, nr = 0, t = 0, buehne = null, wahl = 0, neu = true;
  const X = [-1.59, -0.53, 0.53, 1.59], Z = 5.2, MX = -4;   // Bühne vor dem Eingang
  async function auf() {
    if (buehne) { buehne.an = true; for (const f of buehne.leute) if (f) f.group.visible = true; neu = true; return; }
    buehne = { an: true, leute: [] }; neu = true;
    figuren.forEach(async (d, i) => {
      const f = await lade(d); f.group.position.set(MX + X[i], 0, Z); f.group.rotation.y = 0; f.group.add(schatten());
      f.spiele('Idle'); f.group.visible = !!buehne.an; scene.add(f.group); buehne.leute[i] = f; if (i === wahl) waehle(i);
    });
  }
  function waehle(i) {
    wahl = i; if (!buehne) return;
    buehne.leute.forEach((f, k) => { if (!f) return; f.vor = k === i ? 1 : 0; if (k === i) { f.spiele('Wave', { einmal: true }); f.zeit = 1.9; } else f.spiele('Idle'); });
  }
  function ab() { if (buehne) { buehne.an = false; for (const f of buehne.leute) if (f) f.group.visible = false; } neu = true; }
  function weg() { if (buehne) { for (const f of buehne.leute) if (f) scene.remove(f.group); buehne = null; } blende.style.opacity = 0; if (camera.view) camera.clearViewOffset(); }
  return {
    auf, waehle, ab, weg, zeig(n, s) { nr = n; t = s; }, get wahl() { return wahl; },
    // Tippen auf eine Figur: die nächste auf dem Bildschirm (x von 0 bis 1)
    beiX(x) { if (!buehne) return -1; let best = -1, d = 0.09; buehne.leute.forEach((f, i) => { if (!f) return; P.copy(f.group.position); P.y = 1; P.project(camera); const e = Math.abs((P.x + 1) / 2 - x); if (e < d) { d = e; best = i; } }); return best; },
    tick(dt) {
      const w = innerWidth, h = innerHeight, hoch = h > w;
      if (buehne && buehne.an) {
        for (const f of buehne.leute) if (f) {
          f.group.position.z += (Z + (f.vor ? 0.7 : 0) - f.group.position.z) * Math.min(1, dt * 4); f.update(dt);
          if (f.zeit > 0 && (f.zeit -= dt) <= 0) f.spiele('Idle', { blende: 0.4 });
        }
        const cx = MX + X[wahl] * 0.28; kam.set(cx, 1.45, Z + (hoch ? 6.2 : 5.7)); ziel.set(cx, 1.0, Z);
        if (neu) { camera.position.copy(kam); Q.copy(ziel); neu = false; } else { camera.position.lerp(kam, Math.min(1, dt * 2.5)); Q.lerp(ziel, Math.min(1, dt * 2.5)); }
        camera.lookAt(Q); blende.style.opacity = 0;
        // Menü rechts (hochkant: unten): das Bild rückt in den freien Teil
        if (hoch) camera.setViewOffset(w, h, 0, h * 0.24, w, h); else camera.setViewOffset(w, h, Math.min(w * 0.225, 300), 0, w, h);
        return;
      }
      if (camera.view) camera.clearViewOffset();
      if (!ruhig()) t += dt; if (t > FAHRTEN[nr].t) { t = 0; nr = (nr + 1) % FAHRTEN.length; erste = false; }
      const f = FAHRTEN[nr], u = ruhig() ? 0.5 : t / f.t, k = 0.15 + 0.85 * weich(u) * 0.5 + 0.5 * u * 0.85 * 0.5; neu = true;
      P.fromArray(f.a).lerp(V.fromArray(f.b), k); camera.position.copy(P); P.fromArray(f.va).lerp(V.fromArray(f.vb), k); camera.lookAt(P);
      blende.style.opacity = ruhig() || !erste ? 0 : Math.max(0, 1 - t / 0.9).toFixed(3);   // nur das allererste Bild kommt aus dem Dunkeln, danach wird überblendet (schnitt.js)
    },
  };
}
