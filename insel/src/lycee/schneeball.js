// Schneeballschlacht im Hof: 3 gegen 3 auf dem verschneiten Sportplatz (24.12.2026 neu gebaut, vorher allein gegen drei ohne Deckung).
// Laufen: Joystick oder WASD. Werfen: kurz tippen = flach und schnell, halten = hoher Bogen über die Mauer. Gezielt wird von selbst auf das
// nächste Gegenüber in Laufrichtung. Schneemauern halten Bälle auf und bröckeln. Goldene Flocke = 8 Sekunden Dreifach-Wurf.
// Drei Treffer ohne getroffen zu werden = Serie (jeder Treffer zählt 2). Die letzten 15 Sekunden zählt alles doppelt.
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { flaeche, schneeDecke } from './texturen.js';

const X0 = 19.4, X1 = 38.6, Z0 = 8.6, Z1 = 26.4, MITTE = 17.5, G = 9.81, MX = (X0 + X1) / 2, BODEN = 0.13;
const ENDSPURT = 15;

export function createSchneeball({ scene, camera, steuerung, input, root, veil = null, ton = () => {}, vib = () => {}, holeFigur = async () => null }) {
  const klemm = THREE.MathUtils.clamp;
  const kugelGeo = new THREE.SphereGeometry(0.13, 12, 9), kugelMat = new THREE.MeshLambertMaterial({ color: '#fbfdff', emissive: '#8fa6c4', emissiveIntensity: 0.25 }), goldMat = new THREE.MeshLambertMaterial({ color: '#ffd45e', emissive: '#c98a10', emissiveIntensity: 0.7 });
  const markeMat = (farbe, op = 0.85) => new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: op, depthWrite: false });
  const ring = (farbe, a, b, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 32), markeMat(farbe, op)); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };
  let kulisse = null, lauf = null;
  // ---------- Schauplatz: Schneedecke über dem Platz, sechs Mauern aus Schneeblöcken, zwei Fahnen ----------
  function bauen() {
    const g = new THREE.Group(); g.name = 'schneeplatz';
    const boden = flaeche(schneeDecke(), 17.2, 40.8, 6.2, 30.8, BODEN - 0.01, 5); g.add(boden);
    const rand = new THREE.SphereGeometry(1, 10, 6), wall = new THREE.InstancedMesh(rand, new THREE.MeshLambertMaterial({ color: '#f1f6fc', emissive: '#7f97b8', emissiveIntensity: 0.12 }), 92), o = new THREE.Object3D(); let n = 0;
    const z = (i, a) => { const s = Math.sin(i * 12.9898 + a * 78.233) * 43758.5453; return s - Math.floor(s); };
    const haufen = (x, zz, gr) => { o.position.set(x, BODEN - 0.08, zz); o.scale.set(gr * (0.9 + z(n, 1) * 0.7), gr * (0.34 + z(n, 2) * 0.3), gr * (0.8 + z(n, 3) * 0.5)); o.rotation.y = z(n, 4) * 3; o.updateMatrix(); wall.setMatrixAt(n++, o.matrix); };
    for (let i = 0; i < 26; i++) { haufen(17.3 + i * 0.94, 30.7 + z(i, 5) * 0.5, 0.8); } for (let i = 0; i < 26; i++) { haufen(17.1 - z(i, 6) * 0.3, 6.4 + i * 0.95, 0.75); haufen(40.9 + z(i, 7) * 0.3, 6.4 + i * 0.95, 0.75); } if (veil) veil.patch(wall.material); wall.count = n; wall.receiveShadow = true; wall.castShadow = true; g.add(wall);
    // Block mit runden Kanten
    const bg = new THREE.BoxGeometry(1, 1, 1, 5, 4, 4), p = bg.attributes.position, v = new THREE.Vector3(), i2 = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); i2.set(klemm(v.x, -0.34, 0.34), klemm(v.y, -0.3, 0.3), klemm(v.z, -0.3, 0.3)); const d = v.clone().sub(i2); if (d.lengthSq() > 1e-6) d.setLength(0.18); p.setXYZ(i, i2.x + d.x, i2.y + d.y, i2.z + d.z); } bg.computeVertexNormals();
    const bm = new THREE.MeshLambertMaterial({ color: '#eaf2fb', emissive: '#7d97bd', emissiveIntensity: 0.16 }), mauern = []; if (veil) veil.patch(bm);
    for (const [mz, seite] of [[13.2, 0], [21.8, 1]]) for (const [k, mx] of [23, 29, 35].entries()) {
      const m = new THREE.Group(), im = new THREE.InstancedMesh(bg, bm, 11); let q = 0;
      for (let r = 0; r < 3; r++) { const anz = r === 1 ? 4 : r === 2 ? 3 : 4; for (let b = 0; b < anz; b++) { o.position.set((b - (anz - 1) / 2) * 0.72, 0.18 + r * 0.34, (z(q + k, 8) - 0.5) * 0.08); o.scale.set(0.8, 0.42, 0.66); o.rotation.set(0, (z(q + k, 9) - 0.5) * 0.12, 0); o.updateMatrix(); im.setMatrixAt(q++, o.matrix); } }
      im.count = q; im.castShadow = im.receiveShadow = true; m.add(im); m.position.set(mx, BODEN - 0.02, mz + (k === 1 ? (seite ? -0.9 : 0.9) : 0)); g.add(m);
      mauern.push({ m, x: mx, z: m.position.z, w: 1.5, t: 0.36, seite, hp: 8, hoch: 1.05, box: { x0: mx - 1.5, x1: mx + 1.5, z0: m.position.z - 0.36, z1: m.position.z + 0.36, y0: 0, y1: 1.1 } });
    }
    for (const [x, zz, f] of [[X0 - 0.6, 11, '#2f7fd6'], [X1 + 0.6, 11, '#2f7fd6'], [X0 - 0.6, 24, '#d8443f'], [X1 + 0.6, 24, '#d8443f']]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.6, 8), new THREE.MeshLambertMaterial({ color: '#d7dee6' })); st.position.set(x, 1.4, zz); st.castShadow = true; g.add(st);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.55, 8, 1), new THREE.MeshLambertMaterial({ color: f, side: THREE.DoubleSide })); fl.position.set(x + 0.5, 2.35, zz); fl.userData.fahne = true; g.add(fl);
    }
    const flocke = new THREE.Group(), fm = new THREE.MeshBasicMaterial({ color: '#ffd45e' }); for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), fm); a.rotation.z = i * Math.PI / 3; flocke.add(a); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.07), fm); b.position.set(Math.sin(-i * Math.PI / 3) * 0.26 * s, Math.cos(i * Math.PI / 3) * 0.26 * s, 0); b.rotation.z = i * Math.PI / 3 + 0.9; flocke.add(b); } } flocke.visible = false; g.add(flocke);
    return { g, mauern, flocke, fahnen: g.children.filter((c) => c.userData.fahne) };
  }

  function spiel({ team = [], gegner = [], sek = 90, leicht = false, ichName = 'Du' } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (ok) => {
      lauf = { laedt: true };
      if (!kulisse) kulisse = bauen(); scene.add(kulisse.g);
      for (const w of kulisse.mauern) { w.hp = 8; w.m.scale.y = 1; w.m.visible = true; w.hoch = 1.05; } kulisse.flocke.visible = false;
      const leute = [{ ich: true, team: 0, name: ichName, p: steuerung.pos, zuck: 0, marke: ring('#ffd166', 0.5, 0.64, 0.95) }];
      const neu = async (t, tm, i) => { const f = await holeFigur(t, tm, i); if (!f) return; scene.add(f.group); f.group.visible = true; const z0 = tm ? 23.6 : 11.4, p = new THREE.Vector3([23, 35, 29][i] + (tm ? 0 : 0.8), 0, z0); f.group.position.copy(p); f.spiele('Idle');
        leute.push({ f, name: t.name, team: tm, p, ziel: p.clone(), deckung: [0, 2, 1][i], modus: 'deckung', modusT: 1 + i * 0.7 + Math.random(), laden: 0, zuck: 0, anim: '', vx: 0, vz: 0, blick: tm ? Math.PI : 0, marke: ring(tm ? '#ff6b6b' : '#4fa3ff', 0.42, 0.52, 0.85) }); };
      for (let i = 0; i < 2; i++) if (team[i]) await neu(team[i], 0, i); for (let i = 0; i < 3; i++) if (gegner[i]) await neu(gegner[i], 1, i);
      for (const x of leute) scene.add(x.marke);
      const zielRing = ring('#7CFC9A', 0.62, 0.74, 0.9), warnung = [0, 1, 2].map(() => ring('#ff5a4a', 0.3, 0.55, 0.8)); scene.add(zielRing); for (const w of warnung) { w.visible = false; scene.add(w); }
      const nahAlt = camera.near; steuerung.teleport(MX, 10.6, 0); steuerung.frei = true; steuerung.kameraAus = true;
      const grenzen = [{ x0: X0 - 3, x1: X1 + 3, z0: MITTE - 0.5, z1: MITTE + 1, y0: 0, y1: 2 }, { x0: X0 - 3, x1: X0, z0: 0, z1: 30, y0: 0, y1: 2 }, { x0: X1, x1: X1 + 3, z0: 0, z1: 30, y0: 0, y1: 2 }, { x0: X0 - 3, x1: X1 + 3, z0: 4, z1: Z0, y0: 0, y1: 2 }], altBoxen = steuerung.extraBoxen; steuerung.extraBoxen = [...altBoxen, ...grenzen, ...kulisse.mauern.map((w) => w.box)];
      const hud = document.createElement('div'); hud.className = 'sb sn';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>' + leute.filter((x) => !x.team).map((x) => x.name).join(' · ') + '</b><span data-t="wir">0</span></div><div class="sb-mitte"><i data-t="uhr">' + sek + '</i><small>Sekunden</small></div><div class="sb-t die"><span data-t="die">0</span><b>' + leute.filter((x) => x.team).map((x) => x.name).join(' · ') + '</b></div></div>' +
        '<div class="sn-serie" data-t="serie" hidden></div><div class="sb-msg" data-t="msg"></div><div class="sb-meter sn-meter" data-t="meter" hidden><i class="fill" data-t="fill"></i><b>Bogen</b><b>flach</b></div>' +
        '<div class="sb-tipp"><span class="pc"><kbd>WASD</kbd> laufen · <kbd>Leertaste</kbd> kurz = flacher Wurf · halten = hoher Bogen über die Mauer</span><span class="touch">Kurz tippen = flacher Wurf · halten = hoher Bogen über die Mauer</span></div>' +
        '<div class="sb-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-k="wurf">Werfen</button></div><button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const L = lauf = { leute, ich: leute[0], kugeln: [], rest: sek, stand: [0, 0], treffer: 0, getroffen: 0, wuerfe: 0, reihe: 0, best: 0, mauer: 0, halten: null, t: 0, aus: 0, start: 3.2, pause: 0, dreifach: 0, flockeT: 9, msgT: 0, hud, zielRing, warnung, ziel: null, endspurt: false, leicht, knopf: false, cam: null };
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]');
      L.$ = $; L.msg = (t, farbe = '#fff', s = 1.3) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); L.msgT = s; };
      const runter = () => { if (L.start <= 0 && L.rest > 0) L.knopf = true; }, hoch = () => { L.knopf = false; };
      const taste = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); L.ende(); return; } if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) runter(); return; } if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyR', 'KeyT', 'KeyX', 'KeyH', 'KeyQ', 'KeyF'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); } };
      const auf = (e) => { if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); e.stopPropagation(); hoch(); } };
      document.addEventListener('keydown', taste, true); document.addEventListener('keyup', auf, true);
      const b = hud.querySelector('[data-k="wurf"]'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } runter(); }); b.addEventListener('pointerup', (e) => { e.stopPropagation(); hoch(); }); b.addEventListener('pointercancel', hoch);
      hud.querySelector('[data-k="weg"]').onclick = () => L.ende();
      L.ende = () => {
        if (lauf !== L) return; lauf = null; document.removeEventListener('keydown', taste, true); document.removeEventListener('keyup', auf, true); hud.remove(); root.classList.remove('sb-modus');
        for (const k of L.kugeln) scene.remove(k.m); for (const x of leute) { if (x.f) scene.remove(x.f.group); scene.remove(x.marke); x.marke.geometry.dispose(); } scene.remove(zielRing, kulisse.g, ...warnung);
        steuerung.extraBoxen = altBoxen; camera.near = nahAlt; camera.updateProjectionMatrix(); steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(MX, 11, 0); steuerung.kamera && steuerung.kamera(0.016, true);
        ok({ treffer: L.treffer, getroffen: L.getroffen, wuerfe: L.wuerfe, best: L.best, wir: L.stand[0], die: L.stand[1], sieg: L.stand[0] > L.stand[1], fertig: L.rest <= 0 });
      };
      L.msg('3 gegen 3 · Schneeballschlacht', '#dff0ff', 1.6);
    });
  }

  // Wurf: hoch 0 = flach und schnell, 1 = hoher Bogen; das Ziel wird vorgehalten
  function werfen(L, von, ziel, hoch, fehler, gold = false) {
    const s = new THREE.Vector3(von.p.x, BODEN + 1.5, von.p.z), d = Math.hypot(ziel.x - s.x, ziel.z - s.z), T = 0.22 + d * 0.036 + hoch * 0.85;
    const zx = ziel.x + (ziel.vx || 0) * T * 0.85 + (Math.random() - 0.5) * fehler, zz = ziel.z + (ziel.vz || 0) * T * 0.85 + (Math.random() - 0.5) * fehler;
    const m = new THREE.Mesh(kugelGeo, gold ? goldMat : kugelMat); m.castShadow = true; scene.add(m);
    L.kugeln.push({ m, p: s, alt: s.clone(), v: new THREE.Vector3((zx - s.x) / T, (1.05 - s.y + 0.5 * G * T * T) / T, (zz - s.z) / T), von, team: von.team, t: 0, T, gold, zx, zz }); ton('klack');
  }
  const naechste = (L, x, blickX, blickZ) => { let b = null, bw = 1e9; for (const y of L.leute) if (y.team !== x.team) { const dx = y.p.x - x.p.x, dz = y.p.z - x.p.z, d = Math.hypot(dx, dz) || 1, w = d * (1.9 - (dx * blickX + dz * blickZ) / d) + (y.zuck > 0 ? 4 : 0); if (w < bw) { bw = w; b = y; } } return b; };
  const hinterMauer = (x) => kulisse.mauern.some((w) => w.hp > 0 && w.seite === x.team && Math.abs(x.p.x - w.x) < 1.45 && (x.team ? x.p.z > w.z && x.p.z < w.z + 2 : x.p.z < w.z && x.p.z > w.z - 2));
  let alt = null; const _v = new THREE.Vector3(), _w = new THREE.Vector3(), KORB = [[29, 0.3, 8.1], [29, 3.4, 8.1], [28.1, 2.85, 8.42], [29.9, 2.85, 8.42], [29, 2.9, 9.1]];
  // Der nahe Korb steht zwischen Kamera und Spielerin/Spieler: vordere Schnittebene knapp dahinter, dann ist die Sicht frei
  const freieSicht = () => { camera.updateMatrixWorld(); camera.getWorldDirection(_v); let t = 0.1; for (const k of KORB) t = Math.max(t, _w.set(...k).sub(camera.position).dot(_v) + 0.12); camera.near = Math.min(t, 6.42); camera.updateProjectionMatrix(); };
  function treffen(L, k, x) {
    k.weg = true; x.zuck = x.ich ? 0.35 : 0.85; x.laden = 0; const ich = k.von.ich, punkte = (L.endspurt ? 2 : 1) * (ich && L.reihe >= 3 ? 2 : 1);
    L.stand[k.team] += punkte; L.$(k.team ? 'die' : 'wir').textContent = L.stand[k.team];
    wucht.treffer(k.p, ich || x.ich ? 0.7 : 0.35, { farbe: '#e8f4ff', farben: ['#ffffff', '#dcecff', '#bcd8f5'], n: ich ? 34 : 18, ton: ich || x.ich });
    if (x.f) { x.f.spiele('HitRecieve', { einmal: true }); x.anim = 'hit'; }
    if (x.ich) { L.getroffen++; if (L.reihe >= 3) L.msg('Serie vorbei', '#ffb4a8'); L.reihe = 0; vib([20, 30]); wucht.glanz('#dcecff'); ton('klack'); }
    if (ich) { L.treffer++; L.reihe++; L.best = Math.max(L.best, L.reihe); vib(15); ton('pling'); if (L.reihe === 3) { L.msg('🔥 Serie! Treffer zählen doppelt', '#ffd166', 1.6); wucht.glanz('#ffd166'); } else L.msg((punkte > 1 ? '+' + punkte + ' ' : '') + 'Treffer!', punkte > 1 ? '#ffd166' : '#dff0ff', 0.8); }
    const s = L.$('serie'); s.hidden = L.reihe < 2; if (!s.hidden) s.textContent = L.reihe >= 3 ? '🔥 ' + L.reihe + ' in Folge · ×2' : L.reihe + ' in Folge';
  }
  function tick(dt) {
    const L = lauf; if (!L || L.laedt) return; dt = wucht.zeit(Math.min(dt, 0.05)); L.t += dt; const pos = steuerung.pos, K = kulisse;
    if (L.msgT > 0 && (L.msgT -= dt) <= 0) L.$('msg').textContent = '';
    const pv = alt ? { vx: (pos.x - alt.x) / Math.max(dt, 0.001), vz: (pos.z - alt.z) / Math.max(dt, 0.001) } : { vx: 0, vz: 0 }; alt = { x: pos.x, z: pos.z }; L.ich.vx = klemm(pv.vx, -6, 6); L.ich.vz = klemm(pv.vz, -6, 6);
    for (const f of K.fahnen) { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(L.t * 5 - p.getX(i) * 5 + f.position.x) * 0.07 * (p.getX(i) + 0.475)); p.needsUpdate = true; }
    // ---------- Kamera: schräg von oben hinter dir, Mauern und Gegenüber immer im Bild ----------
    const hochkant = camera.aspect < 0.9, zx = klemm(pos.x * 0.72 + MX * 0.28, MX - 6, MX + 6), zz = pos.z - (hochkant ? 9.5 : 7.4), f = L.cam ? Math.min(1, dt * 5) : 1;
    L.cam = L.cam || new THREE.Vector3(zx, 0, zz); L.cam.x += (zx - L.cam.x) * f; L.cam.z += (zz - L.cam.z) * f; camera.position.set(L.cam.x, hochkant ? 7.6 : 5.4, L.cam.z); camera.lookAt(L.cam.x * 0.9 + MX * 0.1, 0.7, L.cam.z + (hochkant ? 14 : 12.4)); freieSicht();
    if (L.start > 0) { const v = Math.ceil(L.start); L.start -= dt; if (L.start < 2.6 && Math.ceil(L.start) !== v && L.start > 0) { L.msg(String(Math.ceil(L.start)), '#ffd166', 0.8); ton('klack'); } if (L.start <= 0) { L.msg('Los!', '#7CFC9A', 0.9); ton('melodie'); } }
    const an = L.start <= 0 && L.rest > 0;
    if (an) {
      const r0 = Math.ceil(L.rest); L.rest -= dt; const r1 = Math.max(0, Math.ceil(L.rest)); if (r1 !== r0) { const u = L.$('uhr'); u.textContent = r1; u.classList.toggle('knapp', r1 <= ENDSPURT); if (r1 <= 5 && r1 > 0) ton('klack'); }
      if (!L.endspurt && L.rest <= ENDSPURT) { L.endspurt = true; L.msg('Endspurt! Alles zählt doppelt', '#ffd166', 1.8); wucht.glanz('#ffd166'); ton('melodie2'); }
      // ---------- du ----------
      const fx = Math.sin(steuerung.yaw), fz = Math.cos(steuerung.yaw), nach = steuerung.tempo > 0.6 ? 0.55 : 0; L.ziel = naechste(L, L.ich, fx * nach, 0.75);
      if (L.ich.zuck > 0) L.ich.zuck -= dt; if (L.dreifach > 0 && (L.dreifach -= dt) <= 0) L.hud.classList.remove('gold');
      L.pause -= dt;
      if (L.knopf) { if (!L.halten && L.pause <= 0) { L.halten = { t: 0 }; } if (L.halten) L.halten.t += dt; }
      else if (L.halten) {
        const h = klemm((L.halten.t - 0.16) / 0.75, 0, 1); L.halten = null; L.pause = 0.34; L.wuerfe++; const z = L.ziel, ziel = z ? { x: z.p.x, z: z.p.z, vx: z.vx, vz: z.vz } : { x: pos.x + fx * 9, z: pos.z + 9 };
        const n = L.dreifach > 0 ? 3 : 1; for (let i = 0; i < n; i++) werfen(L, L.ich, { ...ziel, x: ziel.x + (i - (n - 1) / 2) * 1.15 }, h, L.leicht ? 0.25 : 0.5, n > 1);
        steuerung.yaw = Math.atan2(ziel.x - pos.x, ziel.z - pos.z); if (steuerung.figur && steuerung.figur.spiele) { steuerung.emote = 'Interact'; steuerung.emoteBis = performance.now() + 260; }
      }
      const me = L.$('meter'); me.hidden = !L.halten; if (L.halten) { const h = klemm((L.halten.t - 0.16) / 0.75, 0, 1); L.$('fill').style.height = Math.max(6, h * 100) + '%'; }
      // ---------- die anderen: hinter der Mauer, kurz heraus, werfen, zurück ----------
      for (const x of L.leute) {
        if (x.ich) continue; if (x.zuck > 0) x.zuck -= dt; x.modusT -= dt; const w = K.mauern[(x.team ? 3 : 0) + x.deckung], s = x.team ? 1 : -1;
        if (x.modusT <= 0 && x.zuck <= 0) {
          if (x.modus === 'deckung') { x.modus = 'raus'; x.modusT = 1.3; const li = Math.random() < 0.5 ? -1 : 1; x.ziel.set(klemm(w.x + li * (2.1 + Math.random() * 0.9), X0 + 0.6, X1 - 0.6), 0, w.z + s * (0.2 + Math.random() * 1.4)); }
          else if (x.modus === 'raus') { x.modus = 'laden'; x.modusT = 0.55; x.laden = 0.55; const feinde = L.leute.filter((y) => y.team !== x.team); x.gegen = x.team && Math.random() < 0.5 ? L.ich : feinde[Math.floor(Math.random() * feinde.length)]; }
          else if (x.modus === 'laden') { const g = x.gegen, bogen = hinterMauer(g) && Math.random() < 0.55; werfen(L, x, { x: g.p.x, z: g.p.z, vx: (g.vx || 0) * 0.55, vz: (g.vz || 0) * 0.55 }, bogen ? 0.8 : 0.05, (x.team ? (L.leicht ? 2.3 : 1.5) : 1.9)); x.f.spiele('Interact', { einmal: true, tempo: 1.7 }); x.anim = 'wurf'; x.wurfAnim = 0.4; x.modus = Math.random() < 0.3 ? 'raus' : 'zurueck'; x.modusT = x.modus === 'raus' ? 0.7 : 1.6; }
          else { x.modus = 'deckung'; x.modusT = 0.7 + Math.random() * (x.team ? 1.3 : 2); if (Math.random() < 0.2) { const l = [0, 1, 2]; x.deckung = l[Math.floor(Math.random() * 3)]; } }
          if (x.modus === 'zurueck') x.ziel.set(w.x + (Math.random() - 0.5) * 1.6, 0, w.z + s * 1.05);
        }
        const nah = x.modus !== 'laden' && L.kugeln.find((k) => k.team !== x.team && !k.gesehen && Math.hypot(k.p.x - x.p.x, k.p.z - x.p.z) < 3.4); if (nah) { nah.gesehen = true; if (Math.random() < 0.3) x.ziel.x = klemm(x.p.x + (x.p.x > nah.p.x ? 1.8 : -1.8), X0 + 0.5, X1 - 0.5); }
        let dx = x.ziel.x - x.p.x, dz = x.ziel.z - x.p.z; const dd = Math.hypot(dx, dz), tempo = x.zuck > 0 || x.modus === 'laden' ? 0 : 3.3; x.vx = dd > 0.15 ? dx / dd * tempo : 0; x.vz = dd > 0.15 ? dz / dd * tempo : 0; x.p.x += x.vx * dt; x.p.z += x.vz * dt;
        for (const m of K.mauern) if (m.hp > 0) { const cx = klemm(x.p.x, m.box.x0, m.box.x1), cz = klemm(x.p.z, m.box.z0, m.box.z1), ax = x.p.x - cx, az = x.p.z - cz, d = Math.hypot(ax, az); if (d < 0.32) { if (d > 0.001) { x.p.x = cx + ax / d * 0.32; x.p.z = cz + az / d * 0.32; } else x.p.z += s * 0.4; } }
        x.p.z = x.team ? Math.max(MITTE + 0.9, x.p.z) : Math.min(MITTE - 0.9, x.p.z);
        if (x.wurfAnim > 0) x.wurfAnim -= dt; else { const a = x.zuck > 0 ? x.anim : Math.hypot(x.vx, x.vz) > 0.5 ? 'Run' : 'Idle'; if (a !== x.anim) { x.f.spiele(a); x.anim = a; } }
        const b = Math.hypot(x.vx, x.vz) > 0.5 ? Math.atan2(x.vx, x.vz) : x.gegen ? Math.atan2(x.gegen.p.x - x.p.x, x.gegen.p.z - x.p.z) : x.team ? Math.PI : 0; let db = b - x.blick; db = Math.atan2(Math.sin(db), Math.cos(db)); x.blick += db * Math.min(1, dt * 10);
        x.f.group.position.set(x.p.x, x.zuck > 0 ? 0 : 0, x.p.z); x.f.group.rotation.y = x.blick; x.marke.material.color.set(x.modus === 'laden' && x.gegen === L.ich ? '#ffef5a' : x.team ? '#ff6b6b' : '#4fa3ff'); x.marke.scale.setScalar(x.modus === 'laden' ? 1.25 + Math.sin(L.t * 22) * 0.12 : 1);
      }
      // ---------- goldene Flocke ----------
      const fl = K.flocke; if (!fl.visible) { L.flockeT -= dt; if (L.flockeT <= 0) { fl.visible = true; fl.position.set(X0 + 2 + Math.random() * (X1 - X0 - 4), 0.95, 10 + Math.random() * 6); L.msg('Goldene Flocke!', '#ffd166', 0.9); } }
      else { fl.rotation.y += dt * 2.4; fl.position.y = 0.95 + Math.sin(L.t * 3) * 0.12; if (Math.random() < dt * 8) wucht.funken(fl.position, 1, ['#ffd45e', '#fff2b8'], { tempo: 0.4, hoch: 0.7, groesse: 0.06, leben: 0.7, schwer: 1 }); if (Math.hypot(fl.position.x - pos.x, fl.position.z - pos.z) < 0.95) { fl.visible = false; L.flockeT = 16; L.dreifach = 8; L.hud.classList.add('gold'); L.msg('Dreifach-Wurf!', '#ffd166', 1.3); wucht.treffer(fl.position, 0.5, { farbe: '#ffd45e', n: 30 }); wucht.glanz('#ffd166'); ton('melodie'); } }
    } else { L.$('meter').hidden = true; L.halten = null; }
    for (const x of L.leute) { if (x.f && x.f.update) x.f.update(dt); x.marke.position.set(x.p.x, BODEN + 0.012, x.p.z); }
    L.zielRing.visible = an && !!L.ziel; if (L.ziel) { L.zielRing.position.set(L.ziel.p.x, BODEN + 0.018, L.ziel.p.z); L.zielRing.scale.setScalar(1 + Math.sin(L.t * 7) * 0.06); }
    // ---------- Bälle ----------
    let wi = 0;
    for (const k of L.kugeln) {
      k.t += dt; k.alt.copy(k.p); k.v.y -= G * dt; k.p.addScaledVector(k.v, dt); k.m.position.copy(k.p); k.m.rotation.x += dt * 9; if (k.von.ich || k.gold) wucht.spur(k.p, k.gold ? '#ffd45e' : '#ffffff', 0.13, 0.25);
      if (k.team && !k.weg && wi < 3 && Math.hypot(k.zx - pos.x, k.zz - pos.z) < 2.6 && k.t < k.T) { const w = L.warnung[wi++]; w.visible = true; w.position.set(k.zx, BODEN + 0.016, k.zz); w.scale.setScalar(0.6 + 1.2 * (1 - k.t / k.T)); }
      for (const w of K.mauern) if (!k.weg && w.hp > 0 && k.t > 0.1 && k.p.y < BODEN + w.hoch && Math.abs(k.p.x - w.x) < 1.5 && (k.p.z - w.z) * (k.alt.z - w.z) <= 0.12 && Math.abs(k.p.z - w.z) < 0.7 && (w.seite !== k.team || k.t > 0.3)) {
        k.weg = true; w.hp--; w.hoch = 0.45 + 0.6 * w.hp / 8; w.m.scale.y = 0.4 + 0.6 * w.hp / 8; wucht.treffer(k.p, 0.28, { farbe: '#e8f4ff', farben: ['#ffffff', '#cfe2f7'], n: 16, ton: false, stern: false }); if (w.hp <= 0) { w.m.visible = false; const i = steuerung.extraBoxen.indexOf(w.box); if (i >= 0) steuerung.extraBoxen.splice(i, 1); wucht.funken(new THREE.Vector3(w.x, 0.5, w.z), 40, ['#ffffff', '#dcecff'], { tempo: 3, hoch: 3, groesse: 0.13, leben: 0.8 }); if (an) L.msg(w.seite ? 'Mauer zerstört!' : 'Eure Mauer ist weg!', w.seite ? '#7CFC9A' : '#ffb4a8', 1); }
      }
      if (!k.weg && L.rest > 0) for (const x of L.leute) if (x.team !== k.team && !k.weg && x.zuck <= 0 && Math.hypot(k.p.x - x.p.x, k.p.z - x.p.z) < 0.46 && k.p.y > 0.2 && k.p.y < 1.95) treffen(L, k, x);
      if (!k.weg && k.p.y < BODEN + 0.05) { k.weg = true; k.p.y = BODEN + 0.05; wucht.staub(k.p, 0.25, '#ffffff'); }
      if (k.weg) scene.remove(k.m);
    }
    for (; wi < 3; wi++) L.warnung[wi].visible = false; L.kugeln = L.kugeln.filter((k) => !k.weg);
    if (L.rest <= 0) {
      if (!L.aus) { L.aus = L.t; const s = L.stand; L.msg(s[0] > s[1] ? 'Gewonnen!' : s[0] < s[1] ? 'Schluss!' : 'Unentschieden!', s[0] > s[1] ? '#ffd166' : '#fff', 3); ton(s[0] > s[1] ? 'melodie2' : 'melodie'); if (s[0] > s[1]) wucht.glanz('#ffd166'); for (const x of L.leute) if (x.f && (x.team ? s[1] >= s[0] : s[0] >= s[1])) { x.f.spiele('Jubeln'); x.anim = 'Jubeln'; } else if (x.f) { x.f.spiele('Idle'); } }
      else if (L.t - L.aus > 2.6) L.ende();
    }
  }
  return { spiel, tick, get lauf() { return lauf; }, aktiv: () => !!lauf, beenden: () => { if (lauf && lauf.ende) lauf.ende(); } };
}
