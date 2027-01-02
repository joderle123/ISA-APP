// Überblendung bei jedem harten Kameraschnitt (Spiel auf, Spiel zu, Sprung an einen anderen Ort): Das letzte Bild liegt als Standbild
// über der Szene und löst sich auf, sobald das erste neue Bild gezeichnet ist. So sieht man auch kein Ruckeln beim Laden der neuen Bühne.
import * as THREE from 'three';
export function createSchnitt({ canvas, camera, zeichne, darf, ruhig }) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'ly-schnitt'; cv.setAttribute('aria-hidden', 'true'); canvas.parentNode.insertBefore(cv, canvas.nextSibling);
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), p2 = new THREE.Vector3(), q2 = new THREE.Quaternion(); let fov = 0, kennt = false, wartet = 0, zuletzt = -1e9, lauf = null;
  function halte() {   // das gerade Gezeichnete festhalten
    const k = Math.min(1, 1400 / canvas.width); cv.width = Math.round(canvas.width * k); cv.height = Math.round(canvas.height * k);
    x.drawImage(canvas, 0, 0, cv.width, cv.height); if (lauf) { lauf.cancel(); lauf = null; } cv.style.display = 'block'; cv.style.opacity = '1'; wartet = 2; zuletzt = performance.now();
  }
  return {
    // vor dem Umbau aufrufen: die Szene steht noch, wie man sie zuletzt sah
    jetzt() { if (!kennt || !darf() || performance.now() - zuletzt < 250) return; try { zeichne(); halte(); } catch (e) { cv.style.display = 'none'; } },
    // vor jedem Bild: Hat die Kamera einen Satz gemacht, das alte Bild noch einmal aus der alten Stellung zeichnen
    pruefe() {
      if (!kennt || wartet || !darf()) return; const satz = camera.position.distanceToSquared(p) > 9 || Math.abs(camera.quaternion.dot(q)) < 0.5; if (!satz || performance.now() - zuletzt < 250) return;
      p2.copy(camera.position); q2.copy(camera.quaternion); const f2 = camera.fov; camera.position.copy(p); camera.quaternion.copy(q); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      try { zeichne(); halte(); } catch (e) { cv.style.display = 'none'; } camera.position.copy(p2); camera.quaternion.copy(q2); camera.fov = f2; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    },
    danach() {
      p.copy(camera.position); q.copy(camera.quaternion); fov = camera.fov; kennt = true;
      if (wartet && !--wartet) { const ende = () => { cv.style.display = 'none'; lauf = null; }; if (!cv.animate) return ende(); lauf = cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ruhig() ? 200 : 460, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }); lauf.onfinish = ende; }
    },
    aktiv: () => cv.style.display === 'block',
  };
}
