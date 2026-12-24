// Eisbahn im Innenhof (nur im Winter, Dezember bis Februar): Bande mit zwei Eingängen, Lichterkette, Eisfläche mit Spuren der Kufen.
// Wer aufs Eis geht, hat Schlittschuhe an und gleitet (Schwung: steuerung.js „glatt“, Haltung: figuren.js „eis“).
// Pirouette mit E. Eis-Slalom: zwölf Lichtringe der Reihe nach, die Uhr läuft mit.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { detailTextur, HIMMEL, SONNE_INNEN, ABEND } from './oberflaeche.js';

export const EIS = { x0: -15.8, x1: -4.2, z0: -49.4, z1: -41.4, y: 0.1 };
const MX = (EIS.x0 + EIS.x1) / 2, MZ = (EIS.z0 + EIS.z1) / 2, KUFE = 0.045;
export const auf = (x, z, r = 0) => x > EIS.x0 + r && x < EIS.x1 - r && z > EIS.z0 + r && z < EIS.z1 - r;
const LUECKEN = [{ seite: 'z1', m: MX, b: 0.95 }, { seite: 'x0', m: -43.6, b: 0.95 }];   // Eingänge: vom Hof und von den Arkaden
// Drei Bahnen für den Slalom (Anteil an Breite und Tiefe); jede ist flüssig zu fahren, keine engen Haken
const BAHNEN = [
  [[0.5, 0.72], [0.74, 0.76], [0.88, 0.5], [0.74, 0.22], [0.52, 0.34], [0.36, 0.62], [0.18, 0.76], [0.1, 0.48], [0.22, 0.2], [0.44, 0.18], [0.62, 0.44], [0.5, 0.74]],
  [[0.3, 0.76], [0.12, 0.6], [0.14, 0.28], [0.34, 0.16], [0.52, 0.36], [0.68, 0.62], [0.88, 0.68], [0.9, 0.34], [0.72, 0.16], [0.52, 0.26], [0.36, 0.5], [0.5, 0.76]],
  [[0.68, 0.7], [0.88, 0.62], [0.86, 0.26], [0.64, 0.18], [0.4, 0.2], [0.14, 0.24], [0.12, 0.6], [0.32, 0.76], [0.44, 0.52], [0.6, 0.34], [0.74, 0.52], [0.5, 0.74]],
];
export const MEDAILLEN = [38, 30, 24];   // Sekunden: Bronze, Silber, Gold

export function createEisbahn({ scene, camera, steuerung, ui, ton = () => {}, vib = () => {}, wucht = null, spieler = () => null }) {
  const gruppe = new THREE.Group(); gruppe.name = 'eisbahn'; gruppe.visible = false; scene.add(gruppe);
  const extra = [];   // Wände der Bande (nur im Winter)
  let an = false, gebaut = false, zeit = 0;
  // ---------- Eisfläche: Himmel spiegelt sich, Kufenspuren werden auf eine Leinwand gezeichnet ----------
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 512; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const px = (x) => (x - EIS.x0) / (EIS.x1 - EIS.x0) * cv.width, pz = (z) => (z - EIS.z0) / (EIS.z1 - EIS.z0) * cv.height;
  function eisMalen() {
    const v = g.createLinearGradient(0, 0, cv.width, cv.height); v.addColorStop(0, '#cfe6f3'); v.addColorStop(0.5, '#bfdcee'); v.addColorStop(1, '#d3e9f4'); g.fillStyle = v; g.fillRect(0, 0, cv.width, cv.height);
    let n = 7; const z = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { const x = z() * cv.width, y = z() * cv.height, r = 40 + z() * 110, h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, 'rgba(255,255,255,' + (0.1 + z() * 0.16) + ')'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const a = z() * 6.28, r = 60 + z() * 260, x = z() * cv.width, y = z() * cv.height; g.strokeStyle = 'rgba(255,255,255,' + (0.25 + z() * 0.35) + ')'; g.lineWidth = 0.7 + z() * 0.9; g.beginPath(); g.arc(x, y, r, a, a + 0.3 + z() * 0.9); g.stroke(); }
    // Linien wie auf einer kleinen Eisbahn: Mittelkreis und Mittellinie
    g.strokeStyle = 'rgba(214,72,92,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(cv.width / 2, 0); g.lineTo(cv.width / 2, cv.height); g.stroke();
    g.strokeStyle = 'rgba(58,110,190,.55)'; g.beginPath(); g.ellipse(cv.width / 2, cv.height / 2, 1.5 / (EIS.x1 - EIS.x0) * cv.width, 1.5 / (EIS.z1 - EIS.z0) * cv.height, 0, 0, 6.29); g.stroke();
    tex.needsUpdate = true;
  }
  const eis = new THREE.ShaderMaterial({ uniforms: { uEis: { value: tex }, uDetail: { value: detailTextur() }, uO: HIMMEL.oben, uU: HIMMEL.unten, uSonneI: SONNE_INNEN, uAbend: ABEND, uHalb: { value: new THREE.Vector2((EIS.x1 - EIS.x0) / 2, (EIS.z1 - EIS.z0) / 2) }, uM: { value: new THREE.Vector2(MX, MZ) } },
    vertexShader: 'varying vec3 vW; varying vec2 vU; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uEis; uniform sampler2D uDetail; uniform vec3 uO; uniform vec3 uU; uniform vec4 uSonneI; uniform float uAbend; uniform vec2 uHalb; uniform vec2 uM; varying vec3 vW; varying vec2 vU;
    void main() {
      vec3 b = texture2D(uEis, vU).rgb; float n = texture2D(uDetail, vW.xz * 0.5).r - 0.5, m = texture2D(uDetail, vW.xz * 2.3).r - 0.5;
      vec3 V = normalize(vW - cameraPosition), R = normalize(vec3(V.x + n * 0.05 + m * 0.02, max(-V.y, 0.02), V.z + m * 0.03)); float hell = 0.2 + 0.8 * min(uSonneI.w, 1.0);
      vec3 h = mix(uU, uO, smoothstep(0.0, 0.7, R.y)); float fr = 0.08 + 0.62 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 3.0);
      vec2 q = abs(vW.xz - uM); float rand = min(uHalb.x - q.x, uHalb.y - q.y);
      vec3 c = mix(b * (0.92 + n * 0.12), h, fr) * hell * (0.8 + 0.2 * smoothstep(0.0, 0.5, rand));
      c += vec3(1.0, 0.93, 0.8) * pow(max(dot(R, normalize(uSonneI.xyz)), 0.0), 160.0) * uSonneI.w * 0.8;
      if (uAbend > 0.01) {   // abends: warmes Licht der Lichterkette am Rand, blaue Mitte
        vec3 na = b * mix(vec3(0.1, 0.17, 0.36), vec3(0.8, 0.5, 0.28), exp(-rand * 0.8)); float kette = 0.5 + 0.5 * sin((q.x > uHalb.x * (q.y / uHalb.y) ? vW.z : vW.x) * 9.0);
        na += vec3(1.0, 0.68, 0.34) * kette * exp(-rand * 2.4) * 0.35 + mix(vec3(0.03, 0.05, 0.13), vec3(0.09, 0.11, 0.22), fr) * fr; c = mix(c, na, uAbend);
      }
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const birnenMat = [new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), new THREE.MeshBasicMaterial({ color: '#9fd4ff' }), new THREE.MeshBasicMaterial({ color: '#ffb0b8' })];
  const ringe = []; let pfeil = null;
  function bauen() {
    gebaut = true; eisMalen();
    const f = new THREE.Mesh(new THREE.PlaneGeometry(EIS.x1 - EIS.x0, EIS.z1 - EIS.z0), eis); f.rotation.x = -Math.PI / 2; f.position.set(MX, EIS.y, MZ); gruppe.add(f);
    // Bande: weiße Bretter, farbige Leiste, dunkler Sockel – mit Lücken für die Eingänge
    const T = { weiss: [], leiste: [], dunkel: [], holz: [] }, kasten = (art, x0, x1, y0, y1, z0, z1) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); T[art].push(b); };
    const wand = (x0, x1, z0, z1) => {
      kasten('weiss', x0, x1, 0.14, 0.62, z0, z1); kasten('dunkel', x0 - 0.012, x1 + 0.012, 0.03, 0.14, z0 - 0.012, z1 + 0.012); kasten('leiste', x0 - 0.02, x1 + 0.02, 0.62, 0.68, z0 - 0.02, z1 + 0.02);
      extra.push({ x0, x1, z0, z1, y0: 0, y1: 0.7 });
    };
    const D = 0.1, luecke = (s) => LUECKEN.find((l) => l.seite === s);
    for (const s of ['z0', 'z1']) { const z = EIS[s], a = s === 'z0' ? z - D : z, l = luecke(s); if (!l) wand(EIS.x0 - D, EIS.x1 + D, a, a + D); else { wand(EIS.x0 - D, l.m - l.b, a, a + D); wand(l.m + l.b, EIS.x1 + D, a, a + D); } }
    for (const s of ['x0', 'x1']) { const x = EIS[s], a = s === 'x0' ? x - D : x, l = luecke(s); if (!l) wand(a, a + D, EIS.z0, EIS.z1); else { wand(a, a + D, EIS.z0, l.m - l.b); wand(a, a + D, l.m + l.b, EIS.z1); } }
    kasten('dunkel', MX - 0.95, MX + 0.95, 0.03, 0.08, EIS.z1, EIS.z1 + 0.7); kasten('dunkel', EIS.x0 - 0.7, EIS.x0, 0.03, 0.08, -44.55, -42.65);   // Gummimatten
    // Pfosten und Lichterkette
    const ecken = [[EIS.x0 - 0.05, EIS.z0 - 0.05], [MX, EIS.z0 - 0.05], [EIS.x1 + 0.05, EIS.z0 - 0.05], [EIS.x1 + 0.05, MZ], [EIS.x1 + 0.05, EIS.z1 + 0.05], [MX + 1.05, EIS.z1 + 0.05], [MX - 1.05, EIS.z1 + 0.05], [EIS.x0 - 0.05, EIS.z1 + 0.05], [EIS.x0 - 0.05, MZ - 0.6]];
    const H = 2.75, birnen = [[], [], []], schnur = [];
    for (const [x, z] of ecken) { const p = new THREE.CylinderGeometry(0.035, 0.045, H, 10); p.translate(x, H / 2, z); T.holz.push(p.toNonIndexed()); const k = new THREE.SphereGeometry(0.06, 10, 8); k.translate(x, H + 0.02, z); T.holz.push(k.toNonIndexed()); }
    const kette = (a, b, tief) => { const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.42)); let v = null; for (let i = 0; i <= n; i++) { const u = i / n, p = new THREE.Vector3(a[0] + (b[0] - a[0]) * u, H - Math.sin(Math.PI * u) * tief, a[1] + (b[1] - a[1]) * u); if (v) schnur.push(v, p); v = p; if (i && i < n) birnen[(i + schnur.length) % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0].push(new THREE.Matrix4().makeTranslation(p.x, p.y - 0.06, p.z)); } };
    ecken.forEach((e, i) => kette(e, ecken[(i + 1) % ecken.length], i === 5 ? 0.02 : 0.32)); kette(ecken[1], ecken[5], 0.55); kette(ecken[0], ecken[3], 0.6); kette(ecken[8], ecken[4], 0.6);
    birnen.forEach((l, i) => { if (!l.length) return; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.038, 8, 6), birnenMat[i], l.length); l.forEach((m, j) => im.setMatrixAt(j, m)); im.computeBoundingSphere(); gruppe.add(im); });
    gruppe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(schnur), new THREE.LineBasicMaterial({ color: '#2c3440' })));
    const FARBE = { weiss: '#f4f7fa', leiste: '#e2574c', dunkel: '#39414d', holz: '#46525f' };
    for (const k in T) { const m = new THREE.Mesh(mergeGeometries(T[k].map((b) => (b.index ? b.toNonIndexed() : b))), new THREE.MeshLambertMaterial({ color: FARBE[k] })); m.castShadow = k !== 'dunkel'; m.receiveShadow = true; gruppe.add(m); }
    // Schild über dem Eingang
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 112; const s = sc.getContext('2d'); s.fillStyle = '#23446f'; s.beginPath(); s.moveTo(18, 0); s.arcTo(512, 0, 512, 112, 18); s.arcTo(512, 112, 0, 112, 18); s.arcTo(0, 112, 0, 0, 18); s.arcTo(0, 0, 512, 0, 18); s.fill();
    s.fillStyle = '#ffffff'; s.font = '800 60px "Baloo 2", system-ui, sans-serif'; s.textAlign = 'center'; s.textBaseline = 'middle'; const text = 'Eisbahn'; s.fillText(text, 256, 60);
    s.strokeStyle = '#a9d8f5'; s.lineWidth = 5; s.lineCap = 'round'; for (const x of [62, 450]) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; s.beginPath(); s.moveTo(x - Math.cos(a) * 26, 56 - Math.sin(a) * 26); s.lineTo(x + Math.cos(a) * 26, 56 + Math.sin(a) * 26); s.stroke(); }
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 4; const sm = new THREE.MeshBasicMaterial({ map: st, transparent: true });
    for (const d of [0, 1]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.42), sm); t.position.set(MX, 2.42, EIS.z1 + 0.05 + (d ? -0.012 : 0.012)); if (d) t.rotation.y = Math.PI; gruppe.add(t); schilder.push(t); }
    schildMat = sm;
    // Lichtringe für den Slalom
    for (let i = 0; i < 2; i++) { const r = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: i ? '#7fb6e8' : '#ffb52e', transparent: true, opacity: i ? 0.4 : 0.95, depthWrite: false }); const a = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 40), mat); a.rotation.x = -Math.PI / 2; r.add(a);
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.1, 32, 1, true), new THREE.MeshBasicMaterial({ color: i ? '#7fb6e8' : '#ffb52e', transparent: true, opacity: i ? 0.05 : 0.2, side: THREE.DoubleSide, depthWrite: false })); s2.position.y = 0.55; r.add(s2); r.visible = false; r.position.y = EIS.y + 0.012; gruppe.add(r); ringe.push(r); }
    { const k = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), new THREE.MeshBasicMaterial({ color: '#ffb52e' })); k.rotation.x = Math.PI; k.visible = false; gruppe.add(k); pfeil = k; }
  }
  let schildMat = null; const schilder = [];
  // ---------- Schlittschuhe: Kufen an beide Fußknochen ----------
  const kufeMat = new THREE.MeshLambertMaterial({ color: '#d7dee6' }), kufeGeo = (() => { const a = new THREE.BoxGeometry(0.012, 0.026, 0.27), b = new THREE.BoxGeometry(0.02, 0.03, 0.03), c = b.clone(); a.translate(0, 0.013, 0); b.translate(0, 0.038, 0.07); c.translate(0, 0.038, -0.07); return mergeGeometries([a, b, c]); })();
  const mitKufen = new WeakMap(), _a = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3();
  function kufen(f, ja) {
    if (!f || !f.group) return; let k = mitKufen.get(f);
    if (!k) {
      if (!ja) return; k = []; f.group.updateMatrixWorld(true); f.group.getWorldQuaternion(_q);
      f.group.traverse((o) => { if (o.isBone && /^Foot\.?[LR]$/i.test(o.name)) k.push(o); });
      k = k.map((o) => { const m = new THREE.Mesh(kufeGeo, kufeMat); o.getWorldPosition(_a); o.getWorldScale(_s); o.getWorldQuaternion(_q2); const inv = _q2.clone().invert();
        m.quaternion.copy(inv).multiply(_q); m.scale.setScalar(1 / (_s.x || 1)); const y = f.group.getWorldPosition(new THREE.Vector3()).y + (f.bodenHoehe ? f.bodenHoehe() : 0); m.position.copy(new THREE.Vector3(0, y - _a.y - KUFE, 0).add(new THREE.Vector3(0, 0, 0.045).applyQuaternion(_q))).applyQuaternion(inv).multiplyScalar(1 / (_s.x || 1)); o.add(m); return m; });
      mitKufen.set(f, k);
    }
    for (const m of k) m.visible = !!ja;
  }
  // ---------- Leute auf dem Eis: Runden um die Mitte, weichen dir aus ----------
  function leute(liste, dt) {
    for (const x of liste) {
      const E = x.d.eis; if (!E) continue;
      if (!an) { if (x.f.group.visible) { x.f.group.visible = false; x.h.x = x.h.z = 1e5; } x.eisWeg = true; continue; }
      if (x.eisWeg !== false) { x.eisWeg = false; x.f.group.visible = true; x.eisT = E.ph; }
      const p = steuerung.pos, gp = x.f.group.position, voraus = Math.hypot(p.x - (gp.x + Math.sin(x.f.group.rotation.y) * 0.9), p.z - (gp.z + Math.cos(x.f.group.rotation.y) * 0.9)), brems = lauf ? 0.6 : 1;
      x.eisV = (x.eisV || 0) + ((voraus < 1.2 ? 0.15 : 1) * brems - (x.eisV || 0)) * Math.min(1, dt * 2.2);
      x.eisT += dt * E.tempo * x.eisV; const t = x.eisT, w = Math.sin(t * 0.37 + E.ph) * 0.2;
      { const dd = Math.hypot(p.x - gp.x, p.z - gp.z), q = dd < 1.1 && auf(p.x, p.z) ? (Math.hypot(gp.x - MX, (gp.z - MZ) * 1.4) > Math.hypot(p.x - MX, (p.z - MZ) * 1.4) && E.rx < 4.6 ? 1 : -1) * 0.75 : 0; x.eisAus = (x.eisAus || 0) + (q - (x.eisAus || 0)) * Math.min(1, dt * 4); }   // ausweichen: innen oder außen vorbei
      const rx = E.rx + w + x.eisAus, rz = E.rz + w * 0.7 + x.eisAus;
      const nx = MX + Math.cos(t) * rx, nz = MZ + Math.sin(t) * rz, dx = nx - gp.x, dz = nz - gp.z;
      if (Math.abs(dx) + Math.abs(dz) < 3 && Math.abs(dx) + Math.abs(dz) > 1e-5) { const y = Math.atan2(dx, dz); let d = y - x.f.group.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); x.f.group.rotation.y += d * Math.min(1, dt * 6); }
      gp.set(nx, 0, nz); x.p.copy(gp); x.h.x = nx; x.h.z = nz; x.F = x.F || { art: 'eis', kraft: 1 }; x.F.kraft = x.eisV > 0.5 ? 1 : 0; x.f.fahren(x.F); if (!x.kufen) { x.kufen = true; kufen(x.f, true); }
      spur(x, nx, nz, dt);
    }
  }
  // Spuren: feine helle Striche hinter den Kufen; die Leinwand wird höchstens fünfmal in der Sekunde neu geladen
  let texT = 0, neu = false;
  function spur(o, x, z, dt) { if (o.sx !== undefined) { const d = Math.hypot(x - o.sx, z - o.sz); if (d < 0.16) return; if (d < 1) { const nx = -(z - o.sz) / d * 0.07, nz = (x - o.sx) / d * 0.07; o.sl = !o.sl; const v = o.sl ? 1 : -1; g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(px(o.sx + nx * v), pz(o.sz + nz * v)); g.lineTo(px(x + nx * v), pz(z + nz * v)); g.stroke(); neu = true; } } o.sx = x; o.sz = z; }
  // ---------- Pirouette ----------
  let dreh = null, pirouetten = 0;
  function pirouette() { if (dreh || !aufEis()) return false; dreh = { t: 0 }; pirouetten++; ton('pling'); vib(10); return true; }
  const aufEis = () => an && auf(steuerung.pos.x, steuerung.pos.z);
  // ---------- Eis-Slalom ----------
  let lauf = null, pill = null;
  const hud = (t) => { if (!pill) { pill = document.createElement('div'); pill.className = 'ly-schnee-hud'; document.body.appendChild(pill); } if (pill.innerHTML !== t) pill.innerHTML = t; };
  const ort = (i) => { const [u, v] = lauf.bahn[i]; return [EIS.x0 + (EIS.x1 - EIS.x0) * u, EIS.z0 + (EIS.z1 - EIS.z0) * v]; };
  const setzeRinge = () => { ringe.forEach((r, j) => { const i = lauf.i + j; r.visible = i < lauf.bahn.length; if (r.visible) { const [x, z] = ort(i); r.position.x = x; r.position.z = z; } }); pfeil.visible = true; };
  const schluss = (r) => { const ok = lauf && lauf.ok; lauf = null; ringe.forEach((x) => { x.visible = false; }); if (pfeil) pfeil.visible = false; if (pill) { pill.remove(); pill = null; } if (ok) ok(r); };
  let letzte = -1;
  function slalom() {
    if (lauf || !an) return Promise.resolve(null);
    letzte = letzte < 0 ? Math.floor(Math.random() * BAHNEN.length) : (letzte + 1) % BAHNEN.length;
    return new Promise((ok) => { lauf = { bahn: BAHNEN[letzte], nr: letzte, i: 0, t: 0, los: false, ok, raus: 0 }; setzeRinge(); });
  }
  function tick(dt, winter, statisten) {
    dt = Math.min(dt, 0.06); zeit += dt;
    if (winter !== an) { an = winter; if (an && !gebaut) bauen(); gruppe.visible = an; steuerung.glatt = an ? (x, z) => auf(x, z) : null; steuerung.extraBoxen = steuerung.extraBoxen.filter((k) => !extra.includes(k)).concat(an ? extra : []); }
    leute(statisten, dt);
    if (!an) return;
    const p = steuerung.pos, da = aufEis(), f = spieler();
    if (f) { if (!da && !mitKufen.has(f) && steuerung.tempo < 0.03 && !steuerung.sitzt && f.aktion === 'Idle') kufen(f, true);   // im Stand anpassen, dann sitzen die Kufen gerade
      if (da) kufen(f, true); else if (mitKufen.has(f)) kufen(f, false); }
    const fern = Math.hypot(p.x - MX, p.z - MZ) > 60;
    { const a = ABEND.value; birnenMat[0].color.setRGB(1, 0.8 + 0.05 * Math.sin(zeit * 1.7), 0.5).multiplyScalar(0.75 + a * 0.55); birnenMat[1].color.setRGB(0.55, 0.8, 1).multiplyScalar(0.75 + a * 0.5 + 0.1 * Math.sin(zeit * 1.1)); birnenMat[2].color.setRGB(1, 0.55, 0.6).multiplyScalar(0.75 + a * 0.5); if (schildMat) schildMat.color.setScalar(1 - a * 0.25); const frei = camera.position.distanceTo(schilder[0].position) > 2.6; for (const t of schilder) t.visible = frei; }   // nicht vor der Kamera hängen
    if (da) spur(steuerung, p.x, p.z, dt); else steuerung.sx = undefined;
    texT += dt; if (neu && !fern && texT > 0.2) { texT = 0; neu = false; tex.needsUpdate = true; }
    if (dreh) { dreh.t += dt; const u = Math.min(1, dreh.t / 1.5); steuerung.eisDreh = Math.PI * 6 * (u * u * (3 - 2 * u)); steuerung.eisEng = Math.sin(Math.PI * u); if (Math.random() < 0.5 && wucht) wucht.funken({ x: p.x, y: EIS.y + 0.03, z: p.z }, 1, ['#ffffff', '#dff1ff'], { tempo: 1.4, hoch: 0.7, groesse: 0.03, leben: 0.4 }); if (u >= 1 || !da) { dreh = null; steuerung.eisDreh = 0; steuerung.eisEng = 0; } }
    if (!lauf) return;
    const [zx, zz] = ort(lauf.i), d = Math.hypot(p.x - zx, p.z - zz);
    ringe[0].scale.setScalar(1 + Math.sin(zeit * 5) * 0.05); pfeil.position.set(zx, 1.75 + Math.sin(zeit * 4) * 0.09, zz); pfeil.rotation.y = zeit * 2;
    if (lauf.los) lauf.t += dt;
    if (d < 0.72) {
      if (!lauf.los) { lauf.los = true; ton('pling'); } else ton('klack');
      vib(8); if (wucht) wucht.funken({ x: zx, y: 0.3, z: zz }, 14, ['#ffb52e', '#ffe2a0', '#ffffff'], { tempo: 2.2, hoch: 2, groesse: 0.05, leben: 0.5 });
      lauf.i++; if (lauf.i >= lauf.bahn.length) { const t = Math.round(lauf.t * 10) / 10; schluss({ zeit: t, sterne: MEDAILLEN.filter((m) => t <= m).length, bahn: letzte }); return; }
      setzeRinge();
    }
    if (!da) { lauf.raus += dt; if (lauf.raus > (lauf.war ? 2.5 : 25) || fern) { schluss(null); return; } } else { lauf.raus = 0; lauf.war = true; }
    hud(lauf.los ? '<b>⛸️ ' + lauf.i + ' / ' + lauf.bahn.length + '</b><span>' + lauf.t.toFixed(1).replace('.', ',') + ' s</span>' : '<b>⛸️ Eis-Slalom</b><span>Fahr zum gelben Ring. Dann läuft die Zeit.</span>');
  }
  return { tick, slalom, pirouette, aufEis, aktiv: () => !!lauf, an: () => an, beenden: () => schluss(null), get lauf() { return lauf; }, get pirouetten() { return pirouetten; }, gruppe };
}
