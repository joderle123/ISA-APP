// Erste Schritte (25.12.2026): Statt sechs Texttafeln vor dem ersten Schritt lernt man die Steuerung beim Tun.
// Eine kleine Karte unten in der Mitte: 1 laufen, 2 umschauen, 3 zum Brett gehen und es öffnen. Jeder Schritt hakt sich selbst ab,
// ein Pfeil und ein Ring zeigen das Ziel in der Welt. „Kenne ich schon“ beendet sie. Alles Weitere sagt das Spiel dort, wo man es braucht (tipps()).
import * as THREE from 'three';

// Pfeil und Ring über einem Ziel in der Welt (auch für besorgung.js)
export function zielMarke(scene, ziel) {
  const g = new THREE.Group(); g.position.set(ziel.x, 0, ziel.z);
  const gold = new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.95, fog: false });
  const pf = new THREE.Group(); const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4), gold); spitze.rotation.x = Math.PI; pf.add(spitze);
  const rand = new THREE.Mesh(new THREE.ConeGeometry(0.255, 0.43, 4), new THREE.MeshBasicMaterial({ color: 0x24304a, side: THREE.BackSide, fog: false })); rand.rotation.x = Math.PI; pf.add(rand); pf.position.y = 2.75; g.add(pf);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 40), new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  scene.add(g); return { g, pf, ring };
}

export function createSchritte({ scene, root, steuerung, ui, touch, ziel, wenigBewegung, onFertig }) {
  let karte = null, i = 0, weg = 0, dreh = 0, alt = null, yaw = 0, marke = null, zeit = 0, pause = 0;
  const FINGER = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 27V9.5a3.5 3.5 0 0 1 7 0V22l9.3 2.2a5 5 0 0 1 3.7 5.6L37.5 39a5 5 0 0 1-5 4.2H23.5a6 6 0 0 1-4.8-2.4L11 30.5a3.3 3.3 0 0 1 4.9-4.4z" fill="#fff" stroke="#24304a" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  const tasten = (l) => l.map((x) => '<kbd>' + x + '</kbd>').join('');
  const SCHRITTE = [
    { titel: 'Laufen', text: touch ? 'Links auf den Bildschirm drücken und ziehen.' : 'Mit W A S D oder den Pfeiltasten.', bild: touch ? '<i class="stick"></i>' + FINGER : tasten(['W', 'A', 'S', 'D']), art: 'lauf', soll: () => weg >= 3 },
    { titel: 'Umschauen', text: touch ? 'Rechts auf dem Bildschirm wischen.' : 'Maus gedrückt halten und ziehen.', bild: touch ? '<i class="spur"></i>' + FINGER : '<i class="spur"></i><span class="maus"></span>', art: 'blick', soll: () => dreh >= 0.7 },
    { titel: 'Geh zum Brett', text: touch ? 'Folge dem Pfeil. Dann auf den Knopf unten rechts tippen.' : 'Folge dem Pfeil. Dann E drücken.', bild: '<svg class="pfeil" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l15 34-15-8-15 8z" fill="#f2b134" stroke="#24304a" stroke-width="2.6" stroke-linejoin="round"/></svg><small></small>', art: 'ziel', soll: () => ui.ebeneArt() === 'km' },
  ];
  function zeig() {
    const s = SCHRITTE[i];
    karte.innerHTML = '<div class="ly-sch-punkte" aria-hidden="true">' + SCHRITTE.map((_, j) => '<i class="' + (j < i ? 'war' : j === i ? 'an' : '') + '"></i>').join('') + '</div>' +
      '<div class="ly-sch-bild ' + s.art + '" aria-hidden="true">' + s.bild + '</div><div class="ly-sch-text"><b>' + s.titel + '</b><span>' + s.text + '</span></div><button type="button">Kenne ich schon</button>';
    karte.querySelector('button').onclick = (e) => { e.stopPropagation(); ende(false); };
    karte.classList.remove('neu', 'gut'); void karte.offsetWidth; karte.classList.add('neu');
    if (s.art === 'ziel' && !marke) marke = zielMarke(scene, ziel);
  }
  function ende(geschafft) {
    if (!karte) return; const k = karte; karte = null; root.classList.remove('ly-mit-schritte'); k.classList.add('weg'); setTimeout(() => k.remove(), 400);
    if (marke) { scene.remove(marke.g); marke.g.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); marke = null; }
    onFertig && onFertig(geschafft);
  }
  return {
    get an() { return !!karte; }, get schritt() { return karte ? i : -1; }, ende,
    start() { if (karte) return; i = 0; weg = 0; dreh = 0; pause = 0; alt = null; yaw = steuerung.cam.yaw; karte = document.createElement('div'); karte.className = 'ly-schritte hud-interactive'; karte.setAttribute('role', 'status'); root.appendChild(karte); zeig(); },
    tick(dt) {
      if (!karte) return; zeit += dt;
      if (marke) { const w = wenigBewegung(); marke.pf.rotation.y = w ? 0.785 : zeit * 1.6; marke.pf.position.y = 2.75 + (w ? 0 : Math.sin(zeit * 3.2) * 0.12); const s = w ? 1 : 1 + 0.12 * Math.sin(zeit * 3.2); marke.ring.scale.set(s, s, 1); }
      if (SCHRITTE[i].art === 'ziel') {   // Richtung und Entfernung auf der Karte: hilft, wenn das Brett gerade nicht im Bild ist
        const dx = ziel.x - steuerung.pos.x, dz = ziel.z - steuerung.pos.z, pf = karte.querySelector('.pfeil'), m = karte.querySelector('.ly-sch-bild small');
        if (pf) pf.style.transform = 'rotate(' + (steuerung.cam.yaw - Math.atan2(dx, dz)).toFixed(2) + 'rad)'; if (m) { const t = Math.round(Math.hypot(dx, dz)) + ' m'; if (m.textContent !== t) m.textContent = t; }
      }
      const p = steuerung.pos; if (alt) weg += Math.min(0.5, Math.hypot(p.x - alt.x, p.z - alt.z)); alt = { x: p.x, z: p.z };
      let d = Math.abs(steuerung.cam.yaw - yaw); if (d > Math.PI) d = Math.abs(d - 2 * Math.PI); if (i === 1) dreh += Math.min(0.4, d); yaw = steuerung.cam.yaw;
      const offen = SCHRITTE[i].art !== 'ziel' && !!ui.ebeneArt(); karte.hidden = offen || !!steuerung.fremd || !!steuerung.brett; root.classList.toggle('ly-mit-schritte', !karte.hidden); if (offen) return;
      if (pause > 0) { pause -= dt; if (pause <= 0) { i++; dreh = 0; zeig(); } return; }
      if (!SCHRITTE[i].soll()) return;
      if (i === SCHRITTE.length - 1) { ende(true); return; }
      karte.classList.add('gut'); karte.querySelector('.ly-sch-bild').innerHTML = '✓'; pause = 0.75;
    },
  };
}
