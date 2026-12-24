// Tageszeit auf dem Schulgelände: Vormittag (Standard), goldene Stunde, Abend, Nacht. Der Himmel (world/sky.js) kann das alles schon;
// hier kommen die Lichter dazu: Laternen an den Wimpelmasten, Wandlampen, Lichterketten, Flutlicht, leuchtende Fenster, Feuerwerk rund um Neujahr.
// Die Lampen leuchten rechnerisch im gemeinsamen Material (veil.js, lampen: true) – ohne echte Lichtquellen und ohne eigene Schatten.
import * as THREE from 'three';
import { BODEN_U, LAMPEN_MAX } from './texturen.js';

export const ZEITEN = { tag: { h: 10.25, sy: '☀️', t: 'Vormittag' }, gold: { h: 17.6, sy: '🌇', t: 'Goldene Stunde' }, abend: { h: 19.15, sy: '🏮', t: 'Abend' }, nacht: { h: 20.6, sy: '🌙', t: 'Nacht' } };
const WARM = [[-24, 5.3, 14, 15], [-6, 5.3, 16.5, 16], [12, 5.3, 14, 15], [-6, 5.3, 32.5, 16], [-3.6, 3.3, -0.55, 8], [3.6, 3.3, -0.55, 8], [-24, 3.3, -1.3, 8], [-12, 3.3, -1.3, 8], [12, 3.3, -1.3, 8], [24, 3.3, -1.3, 8], [-20, 5.2, 40.5, 14], [6, 5.2, 40.5, 14], [-31, 5.2, 27, 14], [5, 5.2, 25, 14], [53, 5.2, 3.0, 15], [-55, 5.2, -4.9, 14]];
// Nordteil (Innenhof, Neubau): eigene Laternen. Leuchten statt der Hoflampen, solange man dort ist – von einer Seite sieht man die andere nicht
const NORD = [[-12, 5.2, -32.5, 18], [9, 5.2, -32.5, 18], [-27.6, 5.2, -36, 13], [26.5, 5.2, -36.5, 14], [23.5, 5.2, -51.6, 13], [38.6, 5.2, -46.6, 13], [-16.9, 3.3, -53.45, 11], [-11.1, 3.3, -53.45, 11], [11.1, 3.3, -53.45, 11], [16.9, 3.3, -53.45, 11], [-33.6, 3.3, -37.4, 9], [33.6, 3.3, -37.4, 9]];
export const MASTEN = [...WARM.slice(10), ...NORD.slice(0, 6)].map(([x, , z]) => [x, z]);
const KALT = [[-100, 10, -27.5, 46], [-72, 10, -27.5, 46], [-100, 10, 11.5, 46], [-72, 10, 11.5, 46], [17, 8, 19, 30], [41, 8, 19, 30]];
export const LAMPEN_N = WARM.length + KALT.length;   // höchstens LAMPEN_MAX (texturen.js)

export function createAbend({ scene, veil, sky, ABEND, uhrZeigen = () => {}, ruhig = () => false, leicht = false, pixel = () => 1 }) {
  const g = new THREE.Group(); g.name = 'abendlicht'; scene.add(g);
  const U = veil.uniforms; [...WARM, ...KALT].forEach((l, i) => { U.uLampen.value[i].set(...l); if (i < LAMPEN_MAX) BODEN_U.uLampenB.value[i].set(...l); }); BODEN_U.uWarmB.value = WARM.length; U.uLampWarm.value = WARM.length;
  let nord = false;
  const zone = (z) => { const n = nord ? z < -28 : z < -30.5; if (n === nord) return; nord = n; WARM.forEach((l, i) => { const q = n ? NORD[i] || [0, -99, 0, 1] : l; U.uLampen.value[i].set(...q); BODEN_U.uLampenB.value[i].set(...q); }); };
  // Gehäuse: Laternenkugeln, Wandlampen, Flutlichtmasten (stehen immer da)
  const teile = [], farben = []; const f = new THREE.Color();
  const dazu = (geo, farbe) => { const q = geo.index ? geo.toNonIndexed() : geo; q.deleteAttribute('uv'); teile.push(q); f.set(farbe); for (let i = 0; i < q.attributes.position.count; i++) farben.push(f.r, f.g, f.b); };
  const kasten = (x, y, z, a, b, c, farbe, dreh = 0) => { const q = new THREE.BoxGeometry(a, b, c); q.rotateY(dreh); q.translate(x, y, z); dazu(q, farbe); };
  for (const [x, y, z] of [...WARM.slice(10), ...NORD.slice(0, 6)]) { const q = new THREE.CylinderGeometry(0.05, 0.08, 5.1, 8); q.translate(x, 2.6, z); dazu(q, '#3a4552'); kasten(x, 5.0, z, 0.32, 0.06, 0.32, '#3a4552'); }
  for (const [x, y, z] of [...WARM.slice(4, 10), ...NORD.slice(6)]) { kasten(x, y, z - 0.16, 0.16, 0.34, 0.1, '#3a4552'); kasten(x, y + 0.2, z, 0.26, 0.05, 0.3, '#3a4552'); }
  for (const [x, y, z] of KALT) { const q = new THREE.CylinderGeometry(0.09, 0.16, y, 10); q.translate(x, y / 2, z); dazu(q, '#59636e'); const zx = x < 0 ? -86 : 29, zz = x < 0 ? -8 : 19, w = Math.atan2(zx - x, zz - z); kasten(x, y + 0.1, z, 1.9, 0.75, 0.22, '#2f3842', w); }
  const n = teile.reduce((a, q) => a + q.attributes.position.count, 0), po = new Float32Array(n * 3), no = new Float32Array(n * 3); let k = 0;
  for (const q of teile) { po.set(q.attributes.position.array, k); no.set(q.attributes.normal.array, k); k += q.attributes.position.array.length; q.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(po, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(no, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3));
  const haus = new THREE.Mesh(geo, veil.patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'lampenmast' })); haus.castShadow = true; g.add(haus);
  // Leuchtkörper
  const kugelM = new THREE.MeshBasicMaterial({ color: '#fff3d6' }), kugeln = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), kugelM, LAMPEN_N + NORD.length), o = new THREE.Object3D();
  [...WARM, ...KALT].forEach(([x, y, z], i) => { const kalt = i >= WARM.length, wand = i > 3 && i < 10; o.position.set(x, y + (kalt ? 0.1 : 0.1), z); o.rotation.y = kalt ? Math.atan2((x < 0 ? -86 : 29) - x, (x < 0 ? -8 : 19) - z) : 0; if (kalt) { o.scale.set(0.84, 0.28, 0.1); o.translateZ(0.1); } else o.scale.setScalar(wand ? 0.11 : 0.19); o.updateMatrix(); kugeln.setMatrixAt(i, o.matrix); }); NORD.forEach(([x, y, z], i) => { o.position.set(x, y + 0.1, z); o.rotation.y = 0; o.scale.setScalar(i > 5 ? 0.11 : 0.19); o.updateMatrix(); kugeln.setMatrixAt(LAMPEN_N + i, o.matrix); }); g.add(kugeln); kugeln.frustumCulled = false;
  // Lichtpunkte (Schein um Lampen und Lichterketten) als eine Punktwolke
  const pkt = [], pf = [], pg = []; const punkt = (x, y, z, farbe, gr) => { pkt.push(x, y, z); f.set(farbe); pf.push(f.r, f.g, f.b); pg.push(gr); };
  WARM.forEach(([x, y, z], i) => punkt(x, y + 0.1, z, '#ffb45a', i > 3 && i < 10 ? 2.4 : 4.6)); NORD.forEach(([x, y, z], i) => punkt(x, y + 0.1, z, '#ffb45a', i > 5 ? 2.4 : 4.6)); KALT.forEach(([x, y, z]) => punkt(x, y + 0.1, z, '#bcd8ff', 6));
  const kette = (a, b, bauch = 0.9, bunt = false) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.round(l / 0.62); for (let i = 1; i < m; i++) { const t = i / m; punkt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * bauch, a[2] + (b[2] - a[2]) * t, bunt ? ['#ff6b5a', '#ffd166', '#5ad6a0', '#6fb7ff'][i % 4] : '#ffc873', 0.62); } };
  kette([-24, 5.35, 14], [-6, 5.35, 16.5]); kette([-6, 5.35, 16.5], [12, 5.35, 14]); kette([-6, 5.35, 16.5], [-6, 5.35, 32.5]);
  kette([-6, 5.4, 16.5], [-4.2, 4, -0.5], 1.1); kette([-24, 5.4, 14], [-20, 4.2, -1.5], 1); kette([12, 5.4, 14], [14, 4.2, -1.5], 1); kette([-30, 8.45, -1.4], [30, 8.45, -1.4], 0, true);
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pkt, 3)); pGeo.setAttribute('color', new THREE.Float32BufferAttribute(pf, 3)); pGeo.setAttribute('aG', new THREE.Float32BufferAttribute(pg, 1));
  const PU = { uAn: { value: 0 }, uH: { value: 800 }, uT: { value: 0 } };
  const punktMat = (frag, vert) => new THREE.ShaderMaterial({ uniforms: PU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, vertexShader: vert, fragmentShader: frag });
  const schein = new THREE.Points(pGeo, punktMat('varying vec3 vC; uniform float uAn; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float k=pow(1.-r,2.6)*.75+smoothstep(.2,.04,r)*1.3; gl_FragColor=vec4(mix(vC,vec3(1.),smoothstep(.22,.02,r)*.8)*k*uAn,1.); }',
    'attribute float aG; varying vec3 vC; uniform float uH, uT; void main(){ vC=color*(.88+.12*sin(uT*2.3+position.x*3.1+position.z*1.7)); vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(aG*uH*projectionMatrix[1][1]*.5/max(.1,-m.z),1.5,uH*.5); }')); schein.frustumCulled = false; schein.renderOrder = 6; g.add(schein);
  // Feuerwerk (rund um Neujahr, abends und nachts): eine Punktwolke, alles im Shader gerechnet
  const heute = new Date(), silvester = (heute.getMonth() === 11 && heute.getDate() >= 24) || (heute.getMonth() === 0 && heute.getDate() <= 8), N = leicht ? 90 : 170, RAK = 3;
  const fw = []; for (let r = 0; r < RAK; r++) { const q = new THREE.BufferGeometry(), p = new Float32Array(N * 3), z = new Float32Array(N); for (let i = 0; i < N; i++) { const a = Math.acos(1 - 2 * (i + 0.5) / N), b = i * 2.39996, s = 0.82 + Math.random() * 0.18; p[i * 3] = Math.sin(a) * Math.cos(b) * s; p[i * 3 + 1] = Math.cos(a) * s; p[i * 3 + 2] = Math.sin(a) * Math.sin(b) * s; z[i] = Math.random(); }
    q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('aZ', new THREE.BufferAttribute(z, 1)); const u = { uA: { value: -1 }, uF: { value: new THREE.Color() }, uG: { value: new THREE.Color() }, uH: PU.uH };
    const m = new THREE.Points(q, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float aZ; varying float vK; varying float vZ; uniform float uA,uH; void main(){ float t=uA; float w=1.-exp(-t*2.6); vec3 p=position*w*15.; p.y-=t*t*2.4; if(t<0.){ p=vec3(0.,t*26.+aZ*t*5.,0.); } vK=t<0.?step(.7,aZ):pow(max(0.,1.-t/2.9),1.3)*(.7+.3*sin(t*30.+aZ*40.)); vZ=aZ; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(1.5,uH*1.35*(.7+aZ*.6)/max(1.,-m.z)); }', fragmentShader: 'varying float vK; varying float vZ; uniform vec3 uF,uG; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float k=pow(1.-r,2.)+smoothstep(.35,0.,r); gl_FragColor=vec4(mix(uF,uG,step(.6,vZ))*k*vK*2.1,1.); }' })); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; m.userData = { t: -1, wart: 2 + r * 1.7, u }; g.add(m); fw.push(m); }
  const FF = ['#ff5a4a', '#ffd166', '#5ad6ff', '#8dff8a', '#ff7ad0', '#c49bff', '#fff0c0'];
  let art = 'tag', h = ZEITEN.tag.h, ziel = h;
  const an = (x) => { const s = Math.max(0, Math.min(1, (x - 17.9) / 0.9)); return s * s * (3 - 2 * s); };
  const anwenden = () => { sky.time.setTimeOfDay(h); const v = an(h); ABEND.value = v; PU.uAn.value = v; U.uAbend.value = v; BODEN_U.uAbendB.value = v; schein.visible = v > 0.01; kugelM.color.set('#c9ccc6').lerp(f.set('#fff3d6'), v); uhrZeigen(h); };
  const api = {
    get art() { return art; }, get an() { return ABEND.value; }, ZEITEN, laternen: WARM,
    setze(a, sofort = false) { if (!ZEITEN[a]) a = 'tag'; art = a; ziel = ZEITEN[a].h; if (sofort || ruhig()) { h = ziel; anwenden(); } },
    weiter() { const l = Object.keys(ZEITEN); api.setze(l[(l.indexOf(art) + 1) % l.length]); return ZEITEN[art]; },
    // Regen/Nacht dürfen nie zu dunkel sein: Grundlicht am Abend anheben
    aufhellen: () => 1 + 1.15 * ABEND.value,
    zone,
    update(dt, t, draussen) {
      PU.uT.value = t; BODEN_U.uZeitB.value = t; PU.uH.value = pixel();
      if (Math.abs(ziel - h) > 0.002) { const weg = ziel - h; h += Math.sign(weg) * Math.min(Math.abs(weg), Math.max(0.6, Math.abs(weg) * 1.8) * dt); anwenden(); }
      const feuer = silvester && ABEND.value > 0.8 && draussen && !ruhig();
      for (const m of fw) { const d = m.userData; if (!feuer && d.t < 0 && !m.visible) continue; if (!m.visible) { d.wart -= dt; if (d.wart > 0) continue; const wi = Math.random() < 0.6 ? Math.PI + (Math.random() - 0.5) * 2.2 : Math.random() * 6.3; m.position.set(Math.sin(wi) * 78, 27 + Math.random() * 12, Math.cos(wi) * 78); d.t = -0.9; d.u.uF.value.set(FF[Math.floor(Math.random() * FF.length)]); d.u.uG.value.set(FF[Math.floor(Math.random() * FF.length)]); m.visible = true; }
        d.t += dt; d.u.uA.value = d.t; if (d.t > 2.9) { m.visible = false; d.t = -1; d.wart = 1.2 + Math.random() * 3.5; } }
    },
  };
  anwenden(); return api;
}
