// Spielplatz in der echten Schule (31.12.2026): Ein Spiel öffnet kein Fenster mehr, sondern holt die Kamera an seinen Ort.
// Die Anzeige (Knöpfe, Texte) liegt durchsichtig über der Welt. Ein Spiel bekommt: Kamerafahrten, die sich an Handy, iPad und
// Querformat anpassen, Zeitlupe, weiche Bewegungen, Antippen in 3D. Alles wird beim Schließen zurückgestellt.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { raumbild } from './tischglanz.js';
export const weich = (p) => p * p * (3 - 2 * p), raus = (p) => 1 - (1 - p) ** 3, feder = (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;

export function createPlatz({ scene, camera, steuerung, input, root, rr, canvas, wucht, leute = () => [], lampen = () => [], ruhig = () => false, ueberblenden = () => {}, unterDach = () => false }) {
  let P = null; const v = new THREE.Vector3(), w = new THREE.Vector3(), strahl = new THREE.Raycaster(), n2 = new THREE.Vector2(), hoch = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4();
  // karte: das .ly-karte-Element; ort: { x, y, z, dreh } = Nullpunkt der Spielgruppe; versteckt: Objekte der Welt, die solange weg sind
  function auf({ karte, ort, versteckt = [], stand = null, fov = 36, schnitt = null, licht = null }) {
    ueberblenden(); if (P) P.zu();
    const ebene = karte.parentElement, g = new THREE.Group(), p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw || 0, figur = steuerung.figur && steuerung.figur.group; g.name = 'buehne-platz'; g.userData.immer = true;
    g.position.set(ort.x, ort.y || 0, ort.z); g.rotation.y = ort.dreh || 0; scene.add(g); g.updateMatrixWorld(true);
    const sicht = versteckt.filter(Boolean).map((o) => [o, o.visible]); for (const [o] of sicht) o.visible = false;
    ebene.classList.add('p3'); root.classList.add('sb-modus'); input.setEnabled(false); steuerung.frei = false; steuerung.kameraAus = true; if (stand) steuerung.teleport(stand[0], stand[1], stand[2] || 0); if (figur) figur.visible = false;
    // Freie Sicht: Möbel zwischen Kamera und Bühne werden weggeschnitten (näher als „schnitt.vorn“ Meter vor dem Ziel UND höher als schnitt.y); Leute, die dort stehen, sind solange weg
    const flaechen = [new THREE.Plane(), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)], geschnitten = new Set(), weg = new Set();
    if (schnitt) { rr.renderer.localClippingEnabled = true; flaechen[1].constant = schnitt.y ?? 0.112; const lauf = (o) => { if (o === g || o.isSprite) return; if (o.isMesh && !o.isSkinnedMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && !m.isShaderMaterial && !m.clippingPlanes) geschnitten.add(m); o.children.forEach(lauf); }; lauf(scene); for (const m of geschnitten) { m.clippingPlanes = flaechen; m.clipIntersection = true; } }
    const sichtFrei = () => { if (!schnitt || !ist) return; const n = v.set(0, 0, -1).applyQuaternion(ist.q), d = Math.max(0.1, ist.d - (schnitt.vorn || 0.8)); flaechen[0].normal.copy(n); flaechen[0].constant = -(n.dot(ist.pos) + d); const mx = g.position.x, mz = g.position.z, L = Math.hypot(mx - ist.pos.x, mz - ist.pos.z) || 1, ux = (mx - ist.pos.x) / L, uz = (mz - ist.pos.z) / L;
      for (const f of leute()) { const q = f.position, a = (q.x - ist.pos.x) * ux + (q.z - ist.pos.z) * uz, b = Math.abs((q.x - ist.pos.x) * uz - (q.z - ist.pos.z) * ux), im = a > -0.8 && a < L + 1.4 && b < 1.6 && Math.abs(q.y - g.position.y) < 2; if (im && f.visible) { f.visible = false; weg.add(f); } else if (!im && weg.has(f)) { f.visible = true; weg.delete(f); } } };
    let soll = null, ist = null, t = 0, zeitT = 0, zeitF = 1, zeitlos = 0, dofA = 0, glanzT = 0, umfang = 0; const anim = []; let tot = false;
    const frei = () => { const r = canvas.getBoundingClientRect(), e = karte.querySelector('.p3-frei'), q = e ? e.getBoundingClientRect() : r; return { r, x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2, b: Math.max(80, q.width), h: Math.max(80, q.height) }; };
    // Kamera so stellen, dass b × h Meter um „mitte“ in den freien Teil des Bildes passen
    function stelle(s) { const f = frei(), tan = Math.tan(s.fov * Math.PI / 360), px = f.r.height / (2 * tan), d = Math.max(s.h * px / f.h, s.b * px / f.b, s.nah || 0.3), r = v.set(...s.von).normalize().transformDirection(g.matrixWorld).clone(), m = g.localToWorld(new THREE.Vector3(...s.mitte)), pos = m.clone().addScaledVector(r, d);
      m4.lookAt(pos, m, hoch); const q = new THREE.Quaternion().setFromRotationMatrix(m4), dx = (f.x - f.r.width / 2) * d / px, dy = (f.y - f.r.height / 2) * d / px; pos.add(w.set(-dx, dy, 0).applyQuaternion(q)); return { pos, q, d, fov: s.fov }; }
    P = {
      gruppe: g, licht, get t() { return t; }, camera,
      blick(s, dauer = 0.9) { s = { von: [0, 0.12, 1], mitte: [0, 0, 0], b: 1, h: 1, fov, dof: 0.35, ...s }; if (ruhig()) dauer = Math.min(dauer, 0.35); if (!ist || dauer <= 0) { soll = { s, t: 1, d: 1, a: null }; ist = stelle(s); } else soll = { s, t: 0, d: dauer, a: { pos: ist.pos.clone(), q: ist.q.clone(), fov: ist.fov, d: ist.d } }; dofA = s.dof * 0.5; },
      freiMass: () => frei(),
      // Mitte (Abstand vor der Kamera) und halbe Breite des Schattenbilds
      schattenMass() { const fest = soll && !soll.f && ist, d = fest ? ist.d : 9, s = fest ? d * Math.tan(camera.fov * Math.PI / 360) * Math.max(1, camera.aspect) * 1.25 : Math.min(15, umfang || 15); return { d: fest ? d : s * 0.5, s: Math.min(15, Math.max(1.6, Math.ceil(s * 4) / 4)) }; },
      // dreht die freie Kamera so, dass ihr Ziel in der Mitte des freien Bildteils liegt (k = Anteil 0…1)
      insFreie(k = 1) { const f = frei(), px = f.r.height / (2 * Math.tan(camera.fov * Math.PI / 360)); camera.rotateY(Math.atan((f.x - f.r.width / 2) / px) * k); camera.rotateX(Math.atan((f.y - f.r.height / 2) / px) * k); },
      // freie Kamera: f(kamera, dt) setzt sie jedes Bild selbst
      kameraVon(f) { soll = f ? { f } : soll; },
      tween(dauer, f, ende, kurve = weich) { const a = { t: 0, d: dauer, f, ende, kurve }; anim.push(a); f(kurve(0)); return a; }, stopp(a) { const i = anim.indexOf(a); if (i >= 0) anim.splice(i, 1); }, leer() { anim.length = 0; },
      schieb(o, ziel, dauer = 0.5, ende, kurve = weich, bogen = 0) { const a = o.position.clone(), b = new THREE.Vector3(...ziel); return P.tween(dauer, (p) => { o.position.lerpVectors(a, b, p); if (bogen) o.position.y += Math.sin(Math.min(1, p) * Math.PI) * bogen; }, ende, kurve); },
      zeitlupe(faktor = 0.25, sek = 0.6) { if (ruhig()) return; zeitF = faktor; zeitT = sek; },
      strahl(e) { const r = canvas.getBoundingClientRect(); n2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); camera.updateMatrixWorld(); strahl.setFromCamera(n2, camera); return strahl; },
      // Punkt auf der Ebene z = tiefe der Spielgruppe (lokale Meter)
      flaeche(e, tiefe = 0) { const s = P.strahl(e).ray, o = g.worldToLocal(s.origin.clone()), d = s.direction.clone().transformDirection(m4.copy(g.matrixWorld).invert()), k = (tiefe - o.z) / d.z; return Number.isFinite(k) && k > 0 ? [o.x + d.x * k, o.y + d.y * k] : [0, 0]; },
      trifft(e, objekte) { return P.strahl(e).intersectObjects(objekte, true); },
      schirm(x, y, z = 0, von = g) { camera.updateMatrixWorld(); v.set(x, y, z); von.localToWorld(v); v.project(camera); const r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height, v.z < 1]; },
      welt(x, y, z, von = g) { return von.localToWorld(new THREE.Vector3(x, y, z)); },
      funken(x, y, z, n, farben, o) { wucht.funken(P.welt(x, y, z), n, farben, { tempo: 0.7, hoch: 0.9, groesse: 0.022, schwer: 3, leben: 0.7, ...o }); }, treffer(x, y, z, k, o) { wucht.treffer(P.welt(x, y, z), k, { mass: 0.22, ...o }); }, glanz: (f) => wucht.glanz(f),
      bild: null,   // vom Spiel gesetzt: f(dt, t)
      tick(dtRoh) { const dt = Math.min(0.1, dtRoh); glanzT -= dt; if (glanzT <= 0) { glanzT = 0.5; raumglanz(g); if (!umfang) { const b = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()); umfang = Math.max(2.2, Math.hypot(b.x, b.z) * 0.62); } } let d = dt; if (zeitT > 0) { zeitT -= dt; d = dt * (zeitT > 0.18 ? zeitF : zeitF + (1 - zeitF) * (1 - Math.max(0, zeitT) / 0.18)); } t += d; zeitlos += dt;
        for (const a of [...anim]) { if (!anim.includes(a)) continue; a.t += d; const p = Math.min(1, a.t / a.d); a.f(a.kurve(p)); if (p >= 1) { P.stopp(a); if (a.ende) a.ende(); } }
        if (P && P.bild) P.bild(d, t); if (!P || !soll) return;
        if (soll.f) { soll.f(camera, d, dt); return; }
        soll.t = Math.min(1, soll.t + dt / soll.d); const z = stelle(soll.s), p = weich(soll.t); if (soll.a) { ist = { pos: soll.a.pos.clone().lerp(z.pos, p), q: soll.a.q.clone().slerp(z.q, p), fov: soll.a.fov + (z.fov - soll.a.fov) * p, d: soll.a.d + (z.d - soll.a.d) * p }; } else ist = z;
        const s = ruhig() ? 0 : 0.0022 * ist.d; camera.position.copy(ist.pos).add(w.set(Math.sin(zeitlos * 0.7) * s, Math.sin(zeitlos * 1.05 + 1) * s, 0).applyQuaternion(ist.q)); camera.quaternion.copy(ist.q); if (camera.fov !== ist.fov) { camera.fov = ist.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); rr.setDof(dofA, ist.d); sichtFrei(); },
      // Standbild der Szene mit eigener Kamera (b × h Pixel) als Bildadresse, z. B. ein Foto auf dem Zettel
      foto(c, b, h) { const r = rr.renderer, q = r.domElement, al = r.toneMapping, ex = r.toneMappingExposure, x = document.createElement('canvas'), W = q.width, H = q.height, k = Math.min(W / b, H / h); x.width = b * 2; x.height = h * 2; c.aspect = W / H; c.zoom = k * h / H; c.updateProjectionMatrix(); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.setRenderTarget(null); const L = lampen(), li = L.map((l) => l.intensity); if (P.licht) L.forEach((l, i) => { if (P.licht[i] !== null) l.intensity = P.licht[i]; }); r.render(scene, c); L.forEach((l, i) => { l.intensity = li[i]; }); x.getContext('2d').drawImage(q, (W - b * k) / 2, (H - h * k) / 2, b * k, h * k, 0, 0, b * 2, h * 2); r.toneMapping = al; r.toneMappingExposure = ex; return x.toDataURL('image/jpeg', 0.88); },
      zu() { if (tot) return; tot = true; if (P === selbst) { ueberblenden(); P = null; } for (const m of geschnitten) { m.clippingPlanes = null; m.clipIntersection = false; } for (const f of weg) f.visible = true; anim.length = 0; scene.remove(g); g.traverse((o) => { if (o.geometry && !o.geometry.userData.bleibt) o.geometry.dispose(); const m = o.material; for (const x of m ? (Array.isArray(m) ? m : [m]) : []) if (!x.userData.bleibt) { if (x.map && !x.map.userData.bleibt) x.map.dispose(); x.dispose(); } });
        for (const [o, s] of sicht) o.visible = s; ebene.classList.remove('p3'); root.classList.remove('sb-modus'); if (figur) figur.visible = true; rr.setDof(0); camera.fov = camera.userData.baseFov || 52; camera.updateProjectionMatrix(); steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0); steuerung.kamera(0.016, true); input.setEnabled(true); },
    };
    const selbst = P;
    return P;
  }
  // Die Sonne wird für dieses Bild zur Bühnenlampe: schräg von vorn links, dicht über dem Geschehen (Decken und Dächer liegen dahinter und stören nicht).
  // Ihr Schattenbild ist nur so groß wie der Ausschnitt – dadurch liegen scharfe, echte Schatten unter Topf, Hand und Schuh.
  const sC = new THREE.Vector3(), sR = new THREE.Vector3(), sN = new THREE.Vector3(), sM = new THREE.Matrix4(), sI = new THREE.Matrix4();
  function buehnenSonne(l) {
    const c = l.shadow.camera, sh = l.shadow, alt = [l.position.clone(), l.target.position.clone(), c.left, c.right, c.top, c.bottom, c.near, c.far, sh.bias, sh.normalBias, sh.radius, sh.intensity], m = P.schattenMass();
    const s = m.s, d = unterDach(P.gruppe.position.x, P.gruppe.position.z) ? 2.3 : 3 + s * 1.6; camera.getWorldDirection(sR); sC.copy(camera.position).addScaledVector(sR, m.d); sR.set(-0.5, 1.15, 0.72).normalize().transformDirection(P.gruppe.matrixWorld);
    const t = 2 * s / (sh.mapSize.x || 2048); sM.lookAt(sR, sN.set(0, 0, 0), hoch); sC.applyMatrix4(sI.copy(sM).invert()); sC.x = Math.round(sC.x / t) * t; sC.y = Math.round(sC.y / t) * t; sC.applyMatrix4(sM);   // auf ganze Schattenpunkte gerundet, damit Ränder bei Kamerafahrten nicht flimmern
    l.target.position.copy(sC); l.position.copy(sC).addScaledVector(sR, d); l.target.updateMatrixWorld(); l.updateMatrixWorld(); c.left = c.bottom = -s; c.right = c.top = s; c.near = 0.02; c.far = d + s * 2.2 + 2; c.updateProjectionMatrix(); sh.bias = -(0.003 + t) / c.far; sh.normalBias = Math.max(0.002, t * 1.6); sh.radius = 3.6; sh.intensity = 0.84;
    return () => { l.position.copy(alt[0]); l.target.position.copy(alt[1]); l.target.updateMatrixWorld(); [c.left, c.right, c.top, c.bottom, c.near, c.far] = alt.slice(2, 8); c.updateProjectionMatrix(); [sh.bias, sh.normalBias, sh.radius, sh.intensity] = alt.slice(8); };
  }
  return { auf, tick: (dt) => { if (P) P.tick(dt); }, aktiv: () => !!P, eigenesLicht: () => !!(P && P.licht),
    // Bühnen fern der Schule haben eigenes, gleichbleibendes Licht (egal ob Tag, Nacht oder Regen): nur für dieses eine Bild, danach gilt wieder das Licht der Welt
    mitLicht(lampen, zeichne) { if (!P || !P.licht) return zeichne(); const alt = lampen.map((l) => l.intensity), r = rr.renderer, ex = r.toneMappingExposure, F = lampen.slice(0, 2).map((l) => [l, l.color.getHex(), l.groundColor ? l.groundColor.getHex() : 0]); lampen.forEach((l, i) => { if (P.licht[i] !== null) l.intensity = P.licht[i]; }); { const a = lampen.map((l) => l.intensity), rest = a[1] * 0.65 + (a[2] || 0) * 0.5 + (a[3] || 0) * 0.93, k = Math.min(1, Math.max(0.68, (2.25 - a[0] * 0.72) / (rest || 1))); for (let i = 1; i < lampen.length; i++) lampen[i].intensity *= k; }   // weiße Wände bleiben weiß statt zu überstrahlen: das flache Grundlicht gibt nach, die Hauptlampe nicht
      r.toneMappingExposure = 0.9; if (F.length === 2) { lampen[0].color.set('#fff0d6'); lampen[1].color.set('#91aede'); lampen[1].groundColor.set('#a29576'); } const zurueck = lampen[0] && lampen[0].castShadow ? buehnenSonne(lampen[0]) : null; zeichne(); if (zurueck) zurueck(); r.toneMappingExposure = ex; for (const [l, c, g] of F) { l.color.setHex(c); if (l.groundColor) l.groundColor.setHex(g); } lampen.forEach((l, i) => { l.intensity = alt[i]; }); } };
}
// Jede Bühne spiegelt einen Raum: Metall und Lack bekommen echtes Umgebungslicht statt dunkler Flächen (nicht auf niedriger Qualität, nicht bei Figuren)
const MIT_GLANZ = new WeakSet();
const DK = new THREE.Box3(), DG = new THREE.Vector3(), GEPRUEFT = new WeakSet();
const raumteil = (b, y) => { b.getSize(DG); return (DG.y < 0.7 && DG.x > 2.2 && DG.z > 2.2 && b.min.y - y > 1.9) || (DG.y > 2 && Math.min(DG.x, DG.z) < 0.35 && Math.max(DG.x, DG.z) > 2); };
function raumglanz(g) { g.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh) return;
  if (o.castShadow && !GEPRUEFT.has(o)) { GEPRUEFT.add(o); if (raumteil(DK.setFromObject(o), g.position.y)) o.castShadow = false; }   // Zimmerdecke und Wände: ließen sonst kein Licht herein
  if (!GLANZ.an) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || !m.isMeshStandardMaterial || MIT_GLANZ.has(m)) continue; MIT_GLANZ.add(m); if (m.envMap || m.userData.ohneGlanz) continue; m.envMap = raumbild(); m.envMapIntensity = 0.13 + 0.85 * m.metalness; m.needsUpdate = true; } }); }
export const GLANZ = { an: !/[?&]glanz=0/.test(location.search) };
// Werkstoffe und Grundformen, die alle drei Spiele brauchen
export const stoff = (farbe, rauh = 0.6, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: rauh, ...o });
export const netz = (geo, m, x = 0, y = 0, z = 0, schatten = true) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = schatten; return k; };
export function rohr(a, b, r, m, seg = 12, r2 = r) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), k = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, d.length(), seg), m); k.position.copy(A).addScaledVector(d, 0.5); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); k.castShadow = k.receiveShadow = true; return k; }
// Kasten mit runden Kanten
export function rundkasten(b, h, t, r = 0.02, seg = 3) { r = Math.min(r, b / 2 - 0.0005, h / 2 - 0.0005); const s = new THREE.Shape(), x = b / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const f = Math.min(r, t / 2 - 0.0005) * 0.7, g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0005, t - 2 * f), bevelEnabled: true, bevelThickness: f, bevelSize: f, bevelOffset: -f, bevelSegments: seg, curveSegments: 6 }); g.translate(0, 0, -t / 2 + f); return g; }
export function tafelbild(b, h, malen) { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); malen(x, b, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.x = x; return t; }
// Arbeitshand im Handschuh: Spitze des Zeigefingers im Nullpunkt, Hand hängt nach unten (−y)
export function handschuh(farbe = '#2f6fd0') { const g = new THREE.Group(), m = stoff(farbe, 0.75), d = stoff('#e9edf4', 0.8), k = (r, l, x, y, z, rx = 0, rz = 0) => { const o = netz(new THREE.CapsuleGeometry(r, l, 6, 12), m, x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  k(0.0115, 0.034, 0, -0.026, 0, 0.12, 0); k(0.0125, 0.03, 0, -0.064, 0.006, 0.3, 0); const h = netz(new THREE.SphereGeometry(0.05, 20, 16), m, 0.022, -0.118, 0.018); h.scale.set(0.95, 1.05, 0.5); g.add(h);
  for (const [x, y] of [[0.025, -0.083], [0.046, -0.09], [0.063, -0.102]]) { k(0.0118, 0.022, x, y, 0.028, 1.15, 0); k(0.011, 0.014, x, y - 0.018, 0.04, 2.6, 0); } k(0.0125, 0.034, -0.026, -0.098, 0.028, 0.5, -0.65);
  const b = netz(new THREE.CylinderGeometry(0.034, 0.037, 0.03, 20), d, 0.024, -0.176, 0.016); b.scale.z = 0.72; g.add(b); const a = netz(new THREE.CylinderGeometry(0.031, 0.036, 0.16, 20), stoff('#d9622b', 0.85), 0.024, -0.265, 0.016); a.scale.z = 0.8; g.add(a); return g; }
// Viele einfarbige Teile zu EINEM Netz mit Eckpunkt-Farben (ein Zeichenaufruf). grund = Eigenlicht, damit ein Innenraum ohne Zusatzlampen hell ist
const PACK = {};
export const packstoff = (grund = 0.25, rauh = 0.6) => { const k = grund + '|' + rauh; if (PACK[k]) return PACK[k]; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rauh }); m.userData.bleibt = true; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * ' + grund.toFixed(3) + ';'); }; m.customProgramCacheKey = () => 'pack' + k; return PACK[k] = m; };
export function packe(g, grund = 0.25, rauh = 0.6) { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), l = [[], []], weg = [], M = new THREE.Matrix4(); g.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.material.map || o.material.transparent || o.material.isMeshBasicMaterial || o.userData.lose) return; const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a); q.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); const n = q.attributes.position.count, c = new Float32Array(n * 3), f = o.material.color; for (let i = 0; i < n; i++) { c[i * 3] = f.r; c[i * 3 + 1] = f.g; c[i * 3 + 2] = f.b; } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); l[raumteil(DK.setFromObject(o), 0) ? 1 : 0].push(q); weg.push(o); }); if (!weg.length) return g; for (const o of weg) { o.parent.remove(o); o.geometry.dispose(); } l.forEach((t, i) => { if (!t.length) return; const k = new THREE.Mesh(mergeGeometries(t, false), packstoff(grund, rauh)); k.castShadow = !i; k.receiveShadow = true; t.forEach((q) => q.dispose()); g.add(k); }); return g; }
