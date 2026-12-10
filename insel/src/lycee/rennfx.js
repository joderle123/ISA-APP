// Effekte für Skate-Downhill und Gipfel-Piste: eigener Renn-Beat (Web Audio) und Partikel (Schnee-Gischt, Funken, Staub, Boost-Spur).
// Alles synthetisch erzeugt – keine Samples, keine fremde Musik.
import * as THREE from 'three';

// ---------- Beat ----------
// 16 Schritte pro Takt, vier Takte Akkordfolge. Im FLOW-Modus kommen Arpeggio und offener Filter dazu.
export function createRennBeat(audio, { bpm = 126, grundtoene = [40, 36, 43, 38] } = {}) {
  const ctx = audio && audio.context;
  if (!ctx) return { start() {}, stop() {}, setFlow() {}, setLaut() {}, setStufe() {} };
  const bus = ctx.createGain(); bus.gain.value = 0;
  bus.connect((audio.buses && audio.buses.sfx) || ctx.destination);
  const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420; filt.Q.value = 6; filt.connect(bus);
  const rausch = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
  { const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const kick = (t, laut = 0.9) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.25); };
  const zisch = (t, laut, lang, hoch, typ = 'highpass') => { const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = rausch; f.type = typ; f.frequency.value = hoch; g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + lang); q.connect(f); f.connect(g); g.connect(bus); q.start(t); q.stop(t + lang + 0.02); };
  const bass = (t, m, lang) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(m), t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + lang); o.connect(g); g.connect(filt); o.start(t); o.stop(t + lang + 0.02); };
  const lead = (t, m, laut) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(hz(m), t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.13); };
  const STEP = 60 / bpm / 4;
  const BASS = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0];
  const ARP = [0, 7, 12, 15, 12, 7, 3, 7];   // Moll-Arpeggio in Halbtönen über dem Grundton
  let uhr = null, naechste = 0, schritt = 0, flow = false, stufe = 1, an = false;
  function planen() {
    while (naechste < ctx.currentTime + 0.25) {
      const t = naechste, i = schritt % 16, takt = Math.floor(schritt / 16) % 4, g = grundtoene[takt];
      if (stufe === 0) { if (i % 4 === 0) zisch(t, 0.22, 0.04, 7000); }
      else {
        if (i % 4 === 0) kick(t);
        if (flow && i === 14) kick(t, 0.6);
        if (i === 4 || i === 12) { zisch(t, 0.5, 0.16, 1500, 'bandpass'); zisch(t, 0.25, 0.08, 4000); }
        if (i % 4 === 2) zisch(t, 0.2, 0.05, 7500);
        else if (flow && i % 2 === 1) zisch(t, 0.09, 0.03, 9000);
        if (BASS[i]) bass(t, g + (i === 14 ? 12 : 0), STEP * 2.2);
        if (stufe >= 2 || flow) lead(t, g + 36 + ARP[i % 8] + (i >= 8 && takt % 2 ? 2 : 0), flow ? 0.06 : 0.03);
      }
      naechste += STEP; schritt++;
    }
  }
  return {
    start() { if (an) return; an = true; naechste = ctx.currentTime + 0.08; schritt = 0; bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0.32, ctx.currentTime, 0.2); planen(); uhr = setInterval(planen, 60); },
    stop() { if (!an) return; an = false; clearInterval(uhr); bus.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => { try { bus.disconnect(); } catch (e) { /* schon weg */ } }, 1500); },
    setFlow(f) { if (f === flow) return; flow = f; filt.frequency.setTargetAtTime(f ? 2400 : 420, ctx.currentTime, 0.15); },
    setStufe(s) { stufe = s; },
    setLaut(v) { bus.gain.setTargetAtTime(v, ctx.currentTime, 0.1); },
  };
}

// ---------- Partikel ----------
const VS = 'attribute float a; attribute float sz; attribute vec3 col; varying float vA; varying vec3 vC; uniform float skala;\n' +
  'void main(){ vA = a; vC = col; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = sz * skala / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }';
const FS = 'varying float vA; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard; gl_FragColor = vec4(vC, vA * (1.0 - d * 1.6)); }';

export function createPartikel(scene, anzahl = 600) {
  const pos = new Float32Array(anzahl * 3), col = new Float32Array(anzahl * 3), a = new Float32Array(anzahl), sz = new Float32Array(anzahl);
  const vel = new Float32Array(anzahl * 3), leben = new Float32Array(anzahl), max = new Float32Array(anzahl), sz0 = new Float32Array(anzahl), schwer = new Float32Array(anzahl), wachs = new Float32Array(anzahl);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('col', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('a', new THREE.BufferAttribute(a, 1)); geo.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { skala: { value: 800 } }, transparent: true, depthWrite: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  let kopf = 0; const _c = new THREE.Color();
  function emit(x, y, z, vx, vy, vz, farbe, l = 0.6, groesse = 0.2, g = 9.81, wachsen = 0) {
    const i = kopf; kopf = (kopf + 1) % anzahl;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
    _c.set(farbe); col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b;
    leben[i] = l; max[i] = l; sz0[i] = groesse; sz[i] = groesse; a[i] = 1; schwer[i] = g; wachs[i] = wachsen;
  }
  function update(dt, camera, hoehePx) {
    mat.uniforms.skala.value = (hoehePx || 800) * 0.5 * camera.projectionMatrix.elements[5];
    for (let i = 0; i < anzahl; i++) {
      if (leben[i] <= 0) { if (a[i] !== 0) a[i] = 0; continue; }
      leben[i] -= dt; const u = Math.max(0, leben[i] / max[i]);
      vel[i * 3 + 1] -= schwer[i] * dt; const zug = 1 - Math.min(1, dt * 1.8);
      vel[i * 3] *= zug; vel[i * 3 + 2] *= zug;
      pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      a[i] = Math.min(1, u * 1.6); sz[i] = sz0[i] * (1 + wachs[i] * (1 - u));
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.a.needsUpdate = true; geo.attributes.sz.needsUpdate = true; geo.attributes.col.needsUpdate = true;
  }
  function weg() { scene.remove(pts); geo.dispose(); mat.dispose(); }
  function leeren() { leben.fill(0); a.fill(0); geo.attributes.a.needsUpdate = true; }
  return { emit, update, weg, leeren };
}
