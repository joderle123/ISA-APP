// Tanzfläche im Pausenraum: Rhythmus-Spiel (24.12.2026 neu gebaut). Noten laufen auf einer Leuchtbahn auf dich zu; im richtigen
// Moment die Spur antippen (oder ← ↓ ↑ → bzw. A S W D). Jeder Treffer spielt einen Ton der Melodie – wer gut trifft, spielt den Song selbst.
// Lange Noten: gedrückt halten. Zehn Treffer am Stück = ×2, zwanzig = ×3, dreißig = Fieber (×4). Daneben kostet nichts, nur die Serie.
// Musik: drei eigene kleine Stücke, komplett im Browser erzeugt (Bass, Schlagzeug, Flächen, Melodie). Dazu eine Lichtshow im Raum.
import * as THREE from 'three';

const SPUREN = [['←', '#38c6ff', ['ArrowLeft', 'KeyA']], ['↓', '#5dfc9a', ['ArrowDown', 'KeyS']], ['↑', '#ffd23f', ['ArrowUp', 'KeyW']], ['→', '#ff5fc4', ['ArrowRight', 'KeyD']]];
const FIEBER = 30, stufe = (combo) => (combo >= FIEBER ? 4 : combo >= 20 ? 3 : combo >= 10 ? 2 : 1);
// Akkorde als Halbtöne über dem Grundton (MIDI), je Takt einer
export const SONGS = [
  { id: 'feierabend', name: 'Feierabend', wie: 'ruhig', bpm: 92, grund: 57, akkorde: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], dichte: 0, farben: ['#38c6ff', '#8f7bff', '#5dfc9a'] },
  { id: 'neonhof', name: 'Neonhof', wie: 'mittel', bpm: 112, grund: 52, akkorde: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], dichte: 0.32, farben: ['#ff5fc4', '#38c6ff', '#ffd23f'] },
  { id: 'letztestunde', name: 'Letzte Stunde', wie: 'schnell', bpm: 132, grund: 50, akkorde: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], dichte: 0.62, farben: ['#ff6a3d', '#ff5fc4', '#8f7bff'] },
];

// Noten: Motive von je einem Takt, die wiederkehren (A A B A · C C B C …), damit man sie wiedererkennt. Reine Funktion (Tests).
export function tanzNoten({ takte = 20, dichte = 0.3, leicht = false, zufall = Math.random } = {}) {
  const d = leicht ? 0 : dichte, noten = [];
  const motiv = (voll) => {
    const m = []; let letzte = Math.floor(zufall() * 4);
    for (let s = 0; s < 8; s++) {
      const auf = s % 2 === 0; if (zufall() >= (auf ? (s % 4 === 0 ? 1 : 0.55 + voll * 0.45) : d * voll * 1.4)) continue;
      let spur = (letzte + (zufall() < 0.5 ? 1 : 3)) % 4; if (zufall() < 0.18) spur = letzte;
      const lang = auf && s < 6 && zufall() < 0.16 ? 1.5 : 0; m.push({ s: s / 2, spur, lang }); letzte = spur;
      if (lang) { s += 3; continue; }
      if (d > 0.5 && voll > 0.8 && s % 4 === 0 && zufall() < 0.35) m.push({ s: s / 2, spur: (spur + 2) % 4, lang: 0 });   // Doppelgriff
    }
    return m;
  };
  const M = { a: motiv(0.35), b: motiv(0.6), c: motiv(1), e: motiv(0.9) }, plan = 'aabaccbceecbaabaccec';
  for (let t = 0; t < takte; t++) for (const n of M[plan[t % plan.length]]) { if (t < 2 && n.s % 2) continue; noten.push({ schlag: t * 4 + n.s, spur: n.spur, lang: n.lang || 0 }); }
  return noten.sort((x, y) => x.schlag - y.schlag);
}

// ---------- Musik ----------
function musik(audio, song, uhr0, takte) {
  const ctx = audio && audio.context; if (!ctx) return { voraus() {}, note() {}, aus() {}, fieber() {} };
  const S = 60 / song.bpm, bus = ctx.createGain(), komp = ctx.createDynamicsCompressor(); bus.gain.value = 0.5; komp.threshold.value = -14; komp.ratio.value = 5; bus.connect(komp); komp.connect((audio.buses && audio.buses.sfx) || ctx.destination);
  const pumpe = ctx.createGain(); pumpe.connect(bus);   // Flächen und Bass weichen der Bassdrum kurz aus
  const echo = ctx.createDelay(1), rueck = ctx.createGain(), eg = ctx.createGain(); echo.delayTime.value = S * 0.75; rueck.gain.value = 0.32; eg.gain.value = 0.26; echo.connect(rueck); rueck.connect(echo); echo.connect(eg); eg.connect(bus);
  const rausch = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); { const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const ton = (typ, m, t, dauer, laut, ziel, filter = 0, stimm = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = typ; o.frequency.value = hz(m); o.detune.value = stimm; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.012); g.gain.setValueAtTime(laut, t + Math.max(0.02, dauer * 0.5)); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
    let e = o; if (filter) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(filter, t); f.frequency.exponentialRampToValueAtTime(Math.max(180, filter * 0.35), t + dauer); o.connect(f); e = f; }
    e.connect(g); g.connect(ziel); o.start(t); o.stop(t + dauer + 0.03); o.onended = () => { o.disconnect(); e.disconnect(); g.disconnect(); }; return { o, g };
  };
  const zisch = (t, laut, lang, art, f0, ziel = bus) => { const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = rausch; f.type = art; f.frequency.value = f0; g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + lang); q.connect(f); f.connect(g); g.connect(ziel); q.start(t); q.stop(t + lang + 0.02); q.onended = () => { q.disconnect(); f.disconnect(); g.disconnect(); }; };
  const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); g.gain.setValueAtTime(0.95, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.24); o.onended = () => { o.disconnect(); g.disconnect(); }; pumpe.gain.setValueAtTime(0.35, t); pumpe.gain.linearRampToValueAtTime(1, t + S * 0.6); };
  let acht = -8, heiss = false; const akkord = (takt) => song.akkorde[((takt % 4) + 4) % 4];
  return {
    voraus(bis) {   // Achtel für Achtel vorausplanen
      for (;; acht++) {
        const t = uhr0 + acht * S / 2; if (t > bis || acht > takte * 8 + 1) return; if (t < ctx.currentTime - 0.02) continue;
        const takt = Math.floor(acht / 8), s = ((acht % 8) + 8) % 8;
        if (acht < 0) { if (s % 2 === 0) ton('square', 81 + (s === 0 ? 7 : 0), t, 0.07, 0.12, bus); continue; }
        if (takt >= takte) { if (s === 0) { kick(t); zisch(t, 0.4, 0.29, 'highpass', 5000); for (const h of akkord(0)) ton('sawtooth', song.grund + 12 + h, t, 1.6, 0.08, bus, 2400); } continue; }
        const ab = takt >= 4, voll = takt >= 8, A = akkord(takt);
        if (s % 2 === 0 && (ab || s % 4 === 0)) kick(t);
        if (ab && (s === 2 || s === 6)) { zisch(t, 0.42, 0.16, 'bandpass', 1900); zisch(t, 0.2, 0.1, 'highpass', 5200); }
        if (s % 2 === 1) zisch(t, voll ? 0.2 : 0.13, 0.05, 'highpass', 8000); if (heiss || (voll && song.bpm > 100)) zisch(t + S / 4, 0.09, 0.03, 'highpass', 9000);
        if (takt === 7 || takt === 15) { if (s >= 4) { zisch(t, 0.18 + s * 0.03, 0.09, 'bandpass', 1500 + s * 200); zisch(t + S / 4, 0.18 + s * 0.03, 0.09, 'bandpass', 1500 + s * 200); } }
        const bassMuster = song.bpm > 120 ? [1, 1, 1, 1, 1, 1, 1, 1] : song.bpm > 100 ? [1, 0, 1, 1, 0, 1, 1, 0] : [1, 0, 0, 1, 0, 0, 1, 0];
        if (takt >= 2 && bassMuster[s]) ton('sawtooth', song.grund - 12 + A[0] + (s === 3 || s === 6 ? 12 : 0), t, S * 0.46, 0.26, pumpe, 700);
        if (s === 0) for (const h of A) { ton('sawtooth', song.grund + 12 + h, t, S * 3.95, 0.035, pumpe, voll ? 1900 : 1000, -7); ton('sawtooth', song.grund + 12 + h, t, S * 3.95, 0.035, pumpe, voll ? 1900 : 1000, 7); }
        if (voll && s % 2 === 1) ton('triangle', song.grund + 24 + A[(acht >> 1) % 3], t, S * 0.3, 0.07, bus);
      }
    },
    note(n, dauer, gut) {   // Melodieton des Treffers: Spur = Stufe im Akkord, passt also immer
      const A = akkord(Math.floor(n.schlag / 4)), h = [A[0], A[1], A[2], A[0] + 12][n.spur] + 24, t = ctx.currentTime + 0.001, d = Math.max(0.32, dauer);
      const a = ton('sawtooth', song.grund + h, t, d, 0.13, bus, gut ? 4200 : 2200, 4); ton('square', song.grund + h, t, d, 0.07, echo, 3000, -4); if (heiss) ton('triangle', song.grund + h + 12, t, d, 0.12, bus);
      return a;
    },
    fieber(an) { heiss = an; if (an) { zisch(ctx.currentTime, 0.4, 0.29, 'highpass', 4500); } },
    aus() { try { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(() => { bus.disconnect(); komp.disconnect(); echo.disconnect(); rueck.disconnect(); eg.disconnect(); pumpe.disconnect(); }, 700); } catch (e) { /* schon weg */ } },
  };
}

// ---------- Lichtshow im Raum: Strahler, Lichtpunkte der Spiegelkugel, Kamera auf Schienen ----------
export function createTanzShow({ scene, camera, mitte, fliesen = [], ruhig = () => false }) {
  const g = new THREE.Group(); g.visible = false; g.name = 'tanzshow'; scene.add(g);
  const D = 3.3, FARBE = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
  const strahl = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { farbe: { value: new THREE.Color() }, k: { value: 0.3 } }, vertexShader: 'varying float vY; varying vec3 vN, vV; void main(){ vY = uv.y; vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float vY; varying vec3 vN, vV; uniform vec3 farbe; uniform float k; void main(){ float r = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(farbe * r * k * (0.12 + 0.88 * vY * vY), 1.0); }' });
  const kegel = new THREE.CylinderGeometry(0.06, 0.75, 1, 24, 1, true); kegel.translate(0, -0.5, 0); const S = [];
  for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) { const m = new THREE.Mesh(kegel, strahl()); m.position.set(x, D, z); m.renderOrder = 7; m.frustumCulled = false; const fl = new THREE.Mesh(new THREE.CircleGeometry(0.8, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { farbe: { value: new THREE.Color() }, k: { value: 0.4 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'varying vec2 vUv; uniform vec3 farbe; uniform float k; void main(){ float r = length(vUv*2.0-1.0); gl_FragColor = vec4(farbe * k * smoothstep(1.0, 0.1, r), 1.0); }' })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.116; fl.renderOrder = 6; g.add(m, fl); S.push({ m, fl, x, z }); }
  // Clublicht: dunkle Kuppel hinter der Figur und dunkler Boden (nur Kulisse, die Figur selbst bleibt hell)
  const nacht = (geo2, seite) => { const m = new THREE.Mesh(geo2, new THREE.MeshBasicMaterial({ color: '#0b0a2c', transparent: true, opacity: 0.8, depthWrite: false, side: seite })); m.renderOrder = 4; m.frustumCulled = false; g.add(m); return m; };
  nacht(new THREE.SphereGeometry(2.75, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2 + 0.05), THREE.BackSide).position.y = 0.12; { const b = nacht(new THREE.CircleGeometry(9, 40), THREE.FrontSide); b.rotation.x = -Math.PI / 2; b.position.y = 0.104; b.material.opacity = 0.62; }
  const kugel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 2), new THREE.MeshStandardMaterial({ color: '#dfe8f5', metalness: 0.2, roughness: 0.2, flatShading: true, emissive: '#8fa6d8', emissiveIntensity: 0.5 })); kugel.position.set(0, 2.95, 0); g.add(kugel);
  const seil = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), new THREE.MeshBasicMaterial({ color: '#333a4a' })); seil.position.set(0, 3.4, 0); g.add(seil);
  const N = 70, pg = new THREE.CircleGeometry(0.085, 10); pg.rotateX(-Math.PI / 2); const punkte = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), N), o = new THREE.Object3D(); punkte.frustumCulled = false; punkte.renderOrder = 6; g.add(punkte);
  g.position.set(mitte.x, 0, mitte.z); const ziel = new THREE.Vector3(), Y = new THREE.Vector3(0, -1, 0), rich = new THREE.Vector3(); let t = 0, schlag = 0, blitz = 0, fieber = false, farben = SONGS[0].farben, kam = 0, nah = 0.1;
  return {
    an(f) { farben = f; g.visible = true; nah = camera.near; fliesen.forEach((x) => { x.position.y = 0.11; x.renderOrder = 5; }); t = 0; kam = 0; fieber = false; }, aus() { g.visible = false; camera.near = nah; camera.updateProjectionMatrix(); fliesen.forEach((f) => { f.material.opacity = 0.45; }); },
    schlag(n) { schlag = n; blitz = 1; fliesen.forEach((f, i) => { const x = i % 3, y = Math.floor(i / 3); f.material.opacity = (fieber ? (i + n) % 2 === 0 : n % 8 < 4 ? (x + y + n) % 3 === 0 : (x === 1) === (n % 2 === 0)) ? 1 : 0.22; }); },
    treffer() { blitz = Math.max(blitz, 0.7); }, fieber(an) { fieber = an; },
    update(dt, hochkant) {
      if (!g.visible) return; t += dt; blitz = Math.max(0, blitz - dt * 3); const r = ruhig();
      farben.forEach((f, i) => FARBE[i].set(f)); kugel.rotation.y += dt * 0.7;
      S.forEach((s, i) => { const w = r ? 0.3 : 1, a = t * (fieber ? 1.5 : 0.8) + i * 1.57; ziel.set(Math.sin(a) * 1.25 * w, 0.09, Math.cos(a * 0.8 + i) * 1.25 * w); rich.set(ziel.x - s.x, 0.09 - D, ziel.z - s.z); s.m.scale.set(1, rich.length(), 1); s.m.quaternion.setFromUnitVectors(Y, rich.normalize()); s.fl.position.x = ziel.x; s.fl.position.z = ziel.z;
        const c = FARBE[(i + (r ? 0 : Math.floor(schlag / 4))) % 3], k = (fieber ? 0.42 : 0.26) + 0.2 * blitz * (r ? 0.3 : 1); s.m.material.uniforms.farbe.value.copy(c); s.m.material.uniforms.k.value = k; s.fl.material.uniforms.farbe.value.copy(c); s.fl.material.uniforms.k.value = k * 1.5; });
      for (let i = 0; i < N; i++) { const a = i * 2.399 + t * 0.35, q = 0.5 + 3.4 * Math.sqrt((i + 0.5) / N); o.position.set(Math.cos(a) * q, 0.118, Math.sin(a) * q); o.scale.set(1 + q * 0.2, 1, 1 + q * 0.2); o.rotation.y = -a; o.updateMatrix(); punkte.setMatrixAt(i, o.matrix); } punkte.instanceMatrix.needsUpdate = true; punkte.material.opacity = 0.3 + 0.25 * blitz;
      // Kamera: vor der tanzenden Figur, langsam hin und her; Figur im oberen Bildteil, die Bahn liegt darunter
      kam += dt; const w = Math.PI / 2 + Math.sin(kam * 0.24) * (r ? 0.12 : 0.5), ab = (hochkant ? 5.2 : 4.1) - (fieber ? 0.4 : 0) - blitz * (r ? 0 : 0.05);
      camera.position.set(mitte.x + Math.sin(w) * ab, 1.5 + Math.sin(kam * 0.31) * (r ? 0 : 0.18), mitte.z + Math.cos(w) * ab); camera.lookAt(mitte.x, hochkant ? 0.15 : 0.02, mitte.z); camera.near = ab - 1.75; camera.updateProjectionMatrix();   // Stühle davor ausblenden
    },
  };
}

// ---------- Spiel ----------
export function tanzSpiel({ audio = null, song = SONGS[1], leicht = false, rekord = 0, ton = () => {}, onSchlag = () => {}, onTreffer = () => {}, onFieber = () => {}, onBild = () => {} } = {}) {
  return new Promise((ok) => {
    const TAKTE = 20, S = 60 / song.bpm, VOR = S * 4 + 0.6, FENSTER = leicht ? 0.19 : 0.155, PERFEKT = leicht ? 0.085 : 0.065, SICHT = leicht ? 2.3 : song.bpm > 120 ? 1.55 : 1.9;
    const noten = tanzNoten({ takte: TAKTE, dichte: song.dichte, leicht }), ende = TAKTE * 4 * S + 1.9;
    const ctx = audio && audio.context, roh = () => (ctx && ctx.state === 'running' ? ctx.currentTime : null), p0 = performance.now() / 1000, c0 = roh(), mitTon = c0 !== null;
    const versatz = mitTon ? Math.min(0.22, ctx.outputLatency || ctx.baseLatency || 0) : 0, null0 = (mitTon ? c0 : p0) + VOR;
    const jetzt = () => (mitTon ? ctx.currentTime : performance.now() / 1000) - null0 - versatz;   // Sekunden seit Schlag 0, so wie man es hört
    const M = musik(mitTon ? audio : null, song, null0, TAKTE);
    const huelle = document.createElement('div'); huelle.className = 'tz'; huelle.style.setProperty('--tz', song.farben[0]); huelle.style.setProperty('--tz2', song.farben[1]);
    huelle.innerHTML = '<div class="tz-licht"></div><canvas></canvas><div class="tz-kopf"><div class="tz-punkte"><b data-k="punkte">0</b><small data-k="info">' + song.name + '</small></div><div class="tz-balken"><i data-k="weit"></i></div></div><div class="tz-mal" data-k="mal"><b>×1</b><i><u data-k="glut"></u></i><small data-k="serie"></small></div><button type="button" class="sb-weg" data-k="weg">Aufhören</button>';
    document.body.appendChild(huelle); const $ = (k) => huelle.querySelector('[data-k="' + k + '"]');
    const cv = huelle.querySelector('canvas'), g = cv.getContext('2d'); let W = 0, H = 0, Q = 1;
    const mess = () => { W = huelle.clientWidth; H = huelle.clientHeight; Q = Math.min(2, window.devicePixelRatio || 1); cv.width = W * Q; cv.height = H * Q; }; mess(); window.addEventListener('resize', mess);
    // Bahn in Perspektive: u = 0 vorn an der Trefferlinie … 1 am Horizont
    const geo = () => { const hoch = W < H, br = Math.min(W * (hoch ? 0.98 : 0.56), 640), yz = H - Math.max(74, Math.min(110, H * 0.13)), yh = H * (hoch ? 0.45 : 0.43); return { br, yz, yh, f: 0.2 }; };
    const punkt = (G, u, x) => { const s = u >= 0 ? 1 / (1 + u * (1 / G.f - 1)) : 1 - u * 0.9, y = G.yh + (G.yz - G.yh) * s; return [W / 2 + (x - 0.5) * G.br * s, y, s]; };
    let punkte = 0, combo = 0, best = 0, treffer = 0, perfekt = 0, fertig = false, rueck = null, letzterSchlag = -99, fieber = false, zeigP = 0; const druckT = [0, 0, 0, 0], an = [false, false, false, false], haelt = [null, null, null, null], funken = [], ringe = [];
    const spritz = (spur, n, farbe) => { const G = geo(), [x, y] = punkt(G, 0, (spur + 0.5) / 4); for (let i = 0; i < n; i++) { const w = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 180 + Math.random() * 420; funken.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, T: 0.35 + Math.random() * 0.4, f: farbe, r: 2 + Math.random() * 3.5 }); } if (funken.length > 240) funken.splice(0, funken.length - 240); };
    const mal = () => { const m = stufe(combo), el = $('mal'); el.dataset.m = m; el.querySelector('b').textContent = '×' + m; $('serie').textContent = combo > 1 ? combo + ' in Folge' : ''; $('glut').style.width = (m >= 4 ? 100 : (combo % 10) * 10) + '%'; const f = m >= 4; if (f !== fieber) { fieber = f; huelle.classList.toggle('fieber', f); M.fieber(f); onFieber(f); if (f) { rueck = { text: 'FIEBER! ×4', farbe: '#ffd23f', t: 1.2, gross: 1.5 }; ton('melodie2'); } } };
    function druck(spur) {
      if (fertig || an[spur]) return; an[spur] = true; druckT[spur] = 0.2; const t = jetzt(); let n = null, d = 1e9;
      for (const x of noten) { if (x.erledigt || x.spur !== spur) continue; const dd = Math.abs(x.schlag * S - t); if (dd < d) { d = dd; n = x; } }
      if (!n || d > FENSTER) return;   // zu früh oder zu spät: kein Abzug
      const top = d <= PERFEKT; n.erledigt = top ? 'perfekt' : 'gut'; treffer++; combo++; best = Math.max(best, combo); if (top) perfekt++;
      punkte += (top ? 40 : 25) * stufe(combo); rueck = { text: top ? 'Perfekt!' : 'Gut!', farbe: top ? '#ffd23f' : '#5dfc9a', t: 0.45, gross: 1 };
      n.klang = M.note(n, n.lang ? n.lang * S : 0, top); if (n.lang) haelt[spur] = { n, bis: (n.schlag + n.lang) * S, c: 0 };
      spritz(spur, top ? 22 : 11, SPUREN[spur][1]); ringe.push({ spur, t: 0, f: top ? '#ffffff' : SPUREN[spur][1] }); mal(); onTreffer(n.erledigt, combo);
    }
    const los = (spur) => { an[spur] = false; const h = haelt[spur]; if (h) { haelt[spur] = null; if (jetzt() < h.bis - 0.2 && h.n.klang && ctx) { try { h.n.klang.g.gain.cancelScheduledValues(ctx.currentTime); h.n.klang.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03); } catch (e) { /* egal */ } } } };
    const taste = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); schluss(true); return; } const i = SPUREN.findIndex((s) => s[2].includes(e.code)); if (i < 0) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) druck(i); };
    const hoch = (e) => { const i = SPUREN.findIndex((s) => s[2].includes(e.code)); if (i >= 0) { e.preventDefault(); e.stopPropagation(); los(i); } };
    document.addEventListener('keydown', taste, true); document.addEventListener('keyup', hoch, true);
    const finger = new Map(), spurVon = (e) => { const G = geo(); return Math.max(0, Math.min(3, Math.floor(((e.clientX - huelle.getBoundingClientRect().left - W / 2) / G.br + 0.5) * 4))); };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const s = spurVon(e); finger.set(e.pointerId, s); druck(s); }); const auf = (e) => { if (finger.has(e.pointerId)) { los(finger.get(e.pointerId)); finger.delete(e.pointerId); } }; window.addEventListener('pointerup', auf); window.addEventListener('pointercancel', auf);
    $('weg').onclick = () => schluss(true);
    function schluss(abbruch) {
      if (fertig) return; fertig = true; document.removeEventListener('keydown', taste, true); document.removeEventListener('keyup', hoch, true); window.removeEventListener('resize', mess); window.removeEventListener('pointerup', auf); window.removeEventListener('pointercancel', auf); M.aus();
      const quote = noten.length ? treffer / noten.length : 0, sterne = quote >= 0.9 ? 3 : quote >= 0.7 ? 2 : quote >= 0.4 ? 1 : 0, erg = { punkte, treffer, perfekt, gesamt: noten.length, best, sterne, song: song.id };
      if (abbruch) { huelle.remove(); ok({ ...erg, sterne: 0, abbruch: true }); return; }
      huelle.classList.add('aus'); if (sterne === 3) ton('melodie2');
      const box = document.createElement('div'); box.className = 'tz-ende';
      box.innerHTML = '<small>' + song.name + '</small><div class="tz-sterne">' + [1, 2, 3].map((i) => '<span class="' + (i <= sterne ? 'an' : '') + '" style="animation-delay:' + (i * 0.22) + 's">★</span>').join('') + '</div><b class="tz-gross">' + punkte + '</b><span class="tz-unter">' + (punkte > rekord && rekord > 0 ? '🏆 Neuer Rekord!' : 'Punkte') + '</span><div class="tz-werte"><div><b>' + Math.round(quote * 100) + ' %</b><small>getroffen</small></div><div><b>' + perfekt + '</b><small>perfekt</small></div><div><b>' + best + '</b><small>längste Serie</small></div></div><div class="tz-knoepfe"><button type="button" data-k="nochmal">Nochmal</button><button type="button" class="haupt" data-k="zu">Weiter</button></div>';
      huelle.appendChild(box); let da = true; const s0 = performance.now(); const lauf = (ms) => { if (!da) return; onBild(Math.min(0.05, (ms - alt) / 1000), W < H); alt = ms; requestAnimationFrame(lauf); }; requestAnimationFrame(lauf);
      const zu = (nochmal) => { if (!da) return; da = false; document.removeEventListener('keydown', ft, true); huelle.remove(); ok({ ...erg, nochmal }); }, ft = (e) => { if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (performance.now() - s0 > 700) zu(false); } };
      box.querySelector('[data-k="zu"]').onclick = () => zu(false); box.querySelector('[data-k="nochmal"]').onclick = () => zu(true); document.addEventListener('keydown', ft, true);
    }
    let alt = performance.now();
    function bild(ms) {
      if (fertig) return; const dt = Math.min(0.05, Math.max(0, (ms - alt) / 1000)); alt = ms; const t = jetzt();
      if (mitTon) M.voraus(ctx.currentTime + 0.7);
      const schlag = Math.floor(t / S); if (schlag !== letzterSchlag && t >= 0) { letzterSchlag = schlag; onSchlag(schlag); }
      for (const n of noten) if (!n.erledigt && t - n.schlag * S > FENSTER) { n.erledigt = 'weg'; if (combo >= 5) rueck = { text: 'Serie vorbei', farbe: '#c9d3e6', t: 0.5, gross: 0.7 }; if (combo) { combo = 0; mal(); } }
      for (let i = 0; i < 4; i++) { const h = haelt[i]; if (h) { h.c += dt; if (h.c > 0.1) { h.c = 0; punkte += 4 * stufe(combo); spritz(i, 3, SPUREN[i][1]); } if (t >= h.bis) { haelt[i] = null; punkte += 10 * stufe(combo); spritz(i, 12, '#ffffff'); } } }
      onBild(dt, W < H); zeichne(t, dt); zeigP += (punkte - zeigP) * Math.min(1, dt * 12); $('punkte').textContent = Math.round(Math.abs(punkte - zeigP) < 1 ? punkte : zeigP); $('weit').style.width = Math.max(0, Math.min(100, t / (ende - 1.9) * 100)) + '%';
      if (t > ende) { schluss(false); return; } requestAnimationFrame(bild);
    }
    const viereck = (a, b, c, d) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); };
    const scheibe = (x, y, r, farbe, pf, hell) => { g.save(); g.translate(x, y); g.scale(1, 0.62); let gr = g.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.7); gr.addColorStop(0, farbe); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha *= 0.45; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 1.7, 0, 7); g.fill(); g.globalAlpha /= 0.45; g.fillStyle = 'rgba(8,10,28,.55)'; g.beginPath(); g.arc(0, r * 0.28, r, 0, 7); g.fill(); gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, farbe); gr.addColorStop(1, farbe); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = hell ? '#fff' : '#141a3a'; g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.fill(); g.restore(); g.fillStyle = hell ? '#141a3a' : '#fff'; g.font = '900 ' + Math.round(r * 0.95) + 'px system-ui'; g.fillText(pf, x, y + r * 0.03); };
    function zeichne(t, dt) {
      g.setTransform(Q, 0, 0, Q, 0, 0); g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; const G = geo(), puls = t >= 0 ? Math.pow(1 - ((t / S) % 1), 2) : 0;
      // Bahn
      const o = [punkt(G, 1, 0), punkt(G, 1, 1), punkt(G, -0.25, 1), punkt(G, -0.25, 0)]; let gr = g.createLinearGradient(0, G.yh, 0, H); gr.addColorStop(0, 'rgba(10,10,34,0)'); gr.addColorStop(0.18, 'rgba(10,10,34,.72)'); gr.addColorStop(1, 'rgba(8,8,26,.94)'); g.fillStyle = gr; viereck(...o); g.fill();
      for (let i = 0; i < 4; i++) { druckT[i] = Math.max(0, druckT[i] - dt); const k = an[i] ? 0.5 : druckT[i] * 2; if (k > 0.01 || haelt[i]) { gr = g.createLinearGradient(0, G.yz, 0, G.yh); gr.addColorStop(0, SPUREN[i][1]); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); g.globalAlpha = Math.min(0.6, k + (haelt[i] ? 0.2 : 0)); g.fillStyle = gr; viereck(punkt(G, 1, i / 4), punkt(G, 1, (i + 1) / 4), punkt(G, -0.25, (i + 1) / 4), punkt(G, -0.25, i / 4)); g.fill(); g.globalAlpha = 1; } }
      for (let b = Math.max(-4, Math.ceil(t / S)); (b * S - t) / SICHT < 1; b++) { const u = (b * S - t) / SICHT, a = punkt(G, u, 0), c = punkt(G, u, 1); g.strokeStyle = b % 4 === 0 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.13)'; g.lineWidth = (b % 4 === 0 ? 3 : 1.5) * a[2]; g.globalAlpha = Math.min(1, (1 - u) * 4); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); } g.globalAlpha = 1;
      for (let i = 0; i <= 4; i++) { const a = punkt(G, 0.97, i / 4), c = punkt(G, -0.25, i / 4), rand = i % 4 === 0; gr = g.createLinearGradient(0, G.yh, 0, G.yz); const f = rand ? (fieber ? '#ffd23f' : song.farben[i ? 1 : 0]) : 'rgba(255,255,255,.2)'; gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.4, f); gr.addColorStop(1, f); g.fillStyle = gr; const b0 = rand ? 1 : 0.5, b1 = rand ? 4 + puls * 3 : 1; viereck([a[0] - b0, a[1]], [a[0] + b0, a[1]], [c[0] + b1, c[1]], [c[0] - b1, c[1]]); g.fill(); }
      const R = G.br / 8 * 0.74;
      SPUREN.forEach(([pf, farbe], i) => { const [x, y] = punkt(G, 0, (i + 0.5) / 4), r = R * (1.04 + puls * 0.05 - druckT[i] * 0.5); g.save(); g.translate(x, y); g.scale(1, 0.62); g.lineWidth = 4 + puls * 2; g.strokeStyle = farbe; g.globalAlpha = 0.65 + puls * 0.35; g.fillStyle = an[i] ? farbe : 'rgba(10,12,34,.8)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.restore(); g.globalAlpha = an[i] ? 1 : 0.75; g.fillStyle = an[i] ? '#10142e' : farbe; g.font = '900 ' + Math.round(R * 0.85) + 'px system-ui'; g.fillText(pf, x, y + 1); g.globalAlpha = 1; });
      for (let k = noten.length - 1; k >= 0; k--) {
        const n = noten[k], farbe = fieber ? '#ffd23f' : SPUREN[n.spur][1], pf = SPUREN[n.spur][0], u = (n.schlag * S - t) / SICHT, h = haelt[n.spur] && haelt[n.spur].n === n;
        if (n.lang && (!n.erledigt || h)) { const u1 = Math.min(1, ((n.schlag + n.lang) * S - t) / SICHT), u0 = h ? 0 : Math.max(-0.2, u); if (u1 > u0 && u0 < 1) { const m = (n.spur + 0.5) / 4, b = 0.045; g.globalAlpha = h ? 0.95 : 0.6; g.fillStyle = farbe; viereck(punkt(G, u1, m - b), punkt(G, u1, m + b), punkt(G, u0, m + b), punkt(G, u0, m - b)); g.fill(); g.globalAlpha = 1; } }
        if (n.erledigt || u > 1 || u < -0.3) continue; const [x, y, s] = punkt(G, u, (n.spur + 0.5) / 4); g.globalAlpha = Math.min(1, (1 - u) * 5); scheibe(x, y, R * s, farbe, pf, n.lang > 0); g.globalAlpha = 1;
      }
      g.globalCompositeOperation = 'lighter';
      for (const r of ringe) { r.t += dt; const u = r.t / 0.35, [x, y] = punkt(G, 0, (r.spur + 0.5) / 4); if (u >= 1) continue; g.globalAlpha = 1 - u; g.strokeStyle = r.f; g.lineWidth = 6 * (1 - u) + 1; g.beginPath(); g.ellipse(x, y, R * (1 + u * 1.1), R * 0.62 * (1 + u * 1.1), 0, 0, 7); g.stroke(); gr = g.createLinearGradient(0, y, 0, y - 190); gr.addColorStop(0, SPUREN[r.spur][1]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.globalAlpha = (1 - u) * 0.5; g.fillRect(x - R * 0.7, y - 190, R * 1.4, 190); }
      for (const f of funken) { f.t += dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t >= f.T) continue; g.globalAlpha = 1 - f.t / f.T; g.fillStyle = f.f; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; while (ringe.length && ringe[0].t > 0.35) ringe.shift(); for (let i = funken.length - 1; i >= 0; i--) if (funken[i].t >= funken[i].T) funken.splice(i, 1);
      const text = (s, y, gr2, farbe, a = 1) => { g.globalAlpha = a; g.font = 'italic 900 ' + Math.round(gr2) + 'px system-ui'; g.lineWidth = gr2 * 0.16; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,10,30,.85)'; g.strokeText(s, W / 2, y); g.fillStyle = farbe; g.fillText(s, W / 2, y); g.globalAlpha = 1; };
      if (t < 0) { const z = Math.ceil(-t / S), r = (-t / S) % 1; if (z <= 4) text(z > 1 ? String(z - 1) : 'Los!', G.yh + (G.yz - G.yh) * 0.42, 60 + 40 * r, '#ffd23f'); else text(song.name, G.yh + (G.yz - G.yh) * 0.42, 40, '#fff'); }
      if (rueck && rueck.t > 0) { rueck.t -= dt; text(rueck.text, G.yh + (G.yz - G.yh) * 0.5, 38 * rueck.gross * (1 + Math.max(0, rueck.t - 0.3) * 1.4), rueck.farbe, Math.min(1, rueck.t * 5)); }
    }
    huelle.__noten = noten; huelle.__t = jetzt; huelle.__S = S; requestAnimationFrame(bild);
  });
}
