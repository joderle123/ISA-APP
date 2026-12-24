// Annexe Junglinster – Wucht: ein gemeinsames Treffergefühl für alle Spiele (Bild, Ton, Zeit, Kamera).
// Regeln: nur im Moment des Treffers, Stärke 0…1 je nach Wucht, Stopp höchstens 0,1 s, Wackeln klingt schnell ab.
// „Weniger Bewegung“: kein Stopp, kein Wackeln, kein Zoom – Ring, Funken und Ton bleiben.
import * as THREE from 'three';
import { createPartikel } from './rennfx.js';

const RING_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const RING_FS = `varying vec2 vUv; uniform vec3 farbe; uniform float u; uniform float stern;
void main(){ vec2 p = vUv * 2.0 - 1.0; float r = length(p), a;
  if (stern > 0.5) { float w = atan(p.y, p.x), z = pow(abs(cos(w * 4.0 + stern)), 30.0) * 0.9 + pow(abs(cos(w * 3.0 - stern)), 24.0); a = (z * smoothstep(1.0, 0.1, r) + 0.8 * smoothstep(0.22, 0.0, r)) * (1.0 - u) * (1.0 - u); }
  else { float d = mix(0.16, 0.025, u), q = abs(r - mix(0.2, 0.95, 1.0 - (1.0 - u) * (1.0 - u))); a = (smoothstep(d, 0.0, q) + 0.25 * smoothstep(d * 4.0, 0.0, q) * step(r, 0.95)) * (1.0 - u) * smoothstep(1.0, 0.97, r); }
  if (a < 0.004) discard; gl_FragColor = vec4(farbe * (1.0 + a), a); }`;

export const wucht = (() => {
  let an = null, fx = null, trauma = 0, stopp = 0, sperre = 0, zoom = 0, zeit = 0, masstab = 1, offen = false, ruhe = 0;
  const ringe = [], alt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 0 }, _q = new THREE.Quaternion(), _v = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  const ruhig = () => !!(an && an.ruhig && an.ruhig());

  function start(o) {
    an = o; const geo = new THREE.PlaneGeometry(2, 2);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: RING_VS, fragmentShader: RING_FS, uniforms: { farbe: { value: new THREE.Color() }, u: { value: 1 }, stern: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.visible = false; m.renderOrder = 6; m.frustumCulled = false; m.name = 'wucht'; an.scene.add(m); ringe.push({ m, t: 1, T: 1, r: 1, blick: true });
    }
  }
  function form(p, r, farbe, T, { boden = false, stern = 0 } = {}) {
    const x = ringe.reduce((a, b) => (b.t / b.T > a.t / a.T ? b : a)); x.t = 0; x.T = T; x.r = r; x.blick = !boden;
    x.m.material.uniforms.farbe.value.set(farbe); x.m.material.uniforms.stern.value = stern; x.m.position.copy(p); x.m.visible = true; x.m.scale.setScalar(r * 0.2);
    if (boden) x.m.rotation.set(-Math.PI / 2, 0, 0);
  }
  function funken(p, n, farben, { tempo = 3, hoch = 2, groesse = 0.07, leben = 0.5, schwer = 9, streu = 1 } = {}) {
    if (!an) return; if (!fx) fx = createPartikel(an.scene, 420); ruhe = 0;
    const N = Math.round(n * (ruhig() ? 0.5 : 1) * (an.leicht ? 0.6 : 1));
    for (let i = 0; i < N; i++) { const w = Math.random() * 6.283, v = tempo * (0.35 + Math.random() * 0.65); fx.emit(p.x, p.y, p.z, Math.cos(w) * v * streu, hoch * (Math.random() * 1.3 - 0.15), Math.sin(w) * v * streu, farben[i % farben.length], leben * (0.6 + Math.random() * 0.7), groesse * (0.6 + Math.random() * 0.8), schwer, -0.4); }
  }
  // tiefer Schlag unter dem Spielton: kurz, je nach Stärke
  function wumm(k) {
    const a = an && an.audio, ctx = a && a.context; if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), ziel = (a.buses && a.buses.sfx) || ctx.destination;
    o.type = 'sine'; o.frequency.setValueAtTime(120 + 50 * k, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12 + 0.1 * k);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 + 0.42 * k, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16 + 0.2 * k);
    o.connect(g); g.connect(ziel); o.start(t); o.stop(t + 0.42); o.onended = () => { o.disconnect(); g.disconnect(); };
  }
  function stoss(k) { if (!ruhig()) trauma = Math.min(1, Math.max(trauma, k)); }
  function halt(s) { if (ruhig() || sperre > 0) return; stopp = Math.max(stopp, Math.min(0.1, s)); sperre = 0.45; }

  // Hauptaufruf: p = Ort, k = Stärke 0…1
  function treffer(p, k = 0.5, { farbe = '#ffe9b0', farben = null, n = 14, boden = false, gross = 1, stern = true, ton = true, stopp: st = null, mass = 1 } = {}) {
    if (!an || !p) return; masstab = mass; k = Math.max(0, Math.min(1, k));
    form(p, (0.45 + 0.9 * k) * gross * mass, farbe, 0.22 + 0.16 * k, { boden });
    if (stern && k > 0.35) form(p, (0.4 + 0.7 * k) * gross * mass, farbe, 0.12 + 0.08 * k, { stern: 1 + Math.random() * 5 });
    funken(p, n * (0.4 + k), farben || [farbe, '#ffffff'], { tempo: (1.4 + 3.4 * k) * mass, hoch: (1 + 2.4 * k) * mass, groesse: (0.05 + 0.04 * k) * mass, schwer: 9 * mass });
    if (k > 0.3) stoss(k * 0.75); if (k > 0.55) { halt(st === null ? 0.03 + 0.06 * k : st); if (!ruhig()) zoom = Math.max(zoom, k); }
    if (ton && k > 0.4) wumm(k);
  }
  // Staub am Boden (Landung, Bodenkontakt)
  function staub(p, k = 0.4, farbe = '#e9dfcb') { if (!an) return; _v.set(p.x, p.y + 0.03, p.z); form(_v, 0.35 + 0.6 * k, farbe, 0.32, { boden: true }); funken(_v, 7 + 10 * k, [farbe], { tempo: 1.2 + 1.8 * k, hoch: 0.7, groesse: 0.09, leben: 0.45, schwer: 1.2 }); }
  // Spur hinter einem schnellen Ball (jedes Bild aufrufen)
  function spur(p, farbe = '#ffffff', gr = 0.12, leben = 0.22) { if (!an) return; if (!fx) fx = createPartikel(an.scene, 420); ruhe = 0; fx.emit(p.x, p.y, p.z, 0, 0, 0, farbe, leben, gr, 0, -0.8); }
  // großer Moment: Rand leuchtet weich auf (langsam, kein Flackern)
  function glanz(farbe = '#ffd166') {
    if (!an || !an.root) return; let e = an.root.querySelector('.ly-glanz'); if (!e) { e = document.createElement('div'); e.className = 'ly-glanz'; an.root.appendChild(e); }
    e.style.setProperty('--gl', farbe); e.classList.remove('an'); void e.offsetWidth; e.classList.add('an');
  }

  return {
    start, treffer, staub, spur, glanz, funken, stoss, halt,
    zeit: (dt) => (stopp > 0 ? dt * 0.06 : dt),
    tick(dt) {
      if (!an) return; zeit += dt; if (stopp > 0) stopp -= dt; if (sperre > 0) sperre -= dt;
      trauma = Math.max(0, trauma - dt * 3.4); zoom = Math.max(0, zoom - dt * 5);
      for (const x of ringe) if (x.m.visible) { x.t += dt; const u = Math.min(1, x.t / x.T); x.m.material.uniforms.u.value = u; x.m.scale.setScalar(x.r * (0.35 + 0.65 * (1 - (1 - u) * (1 - u)))); if (x.blick) x.m.quaternion.copy(an.camera.quaternion); if (u >= 1) x.m.visible = false; }
      if (fx && (ruhe += dt) < 3) fx.update(dt, an.camera, an.hoehe ? an.hoehe() : 800);
    },
    // rund um das Zeichnen: Kamera kurz versetzen, danach zurück – die Spiele merken davon nichts
    vor() { if (!an || (trauma <= 0.01 && zoom <= 0.01)) return; const c = an.camera; offen = true; alt.p.copy(c.position); alt.q.copy(c.quaternion); alt.fov = c.fov; const s = trauma * trauma, m = 0.2 * s * masstab;
      _v.set(Math.sin(zeit * 71) * m, Math.sin(zeit * 57 + 1.7) * m, 0).applyQuaternion(c.quaternion); c.position.add(_v); c.quaternion.multiply(_q.setFromAxisAngle(Z, Math.sin(zeit * 49 + 0.6) * 0.022 * s));
      if (zoom > 0.01 && c.isPerspectiveCamera) { c.fov = alt.fov * (1 - 0.045 * zoom * zoom); c.updateProjectionMatrix(); } c.updateMatrixWorld(); },
    nach() { if (!offen) return; offen = false; const c = an.camera; c.position.copy(alt.p); c.quaternion.copy(alt.q); if (c.fov !== alt.fov) { c.fov = alt.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); },
  };
})();
