// 🕳️ „Boden weg!“ (25.12.2026): Lernen mit den Beinen. Hoch über dem Schulhof schwebt eine Arena. Oben steht eine Frage aus dem
// Prüfungs-Training oder dem Kompass, vor dir liegen zwei bis vier Plattformen mit Antworten. Lauf auf deine Antwort – dann
// verschwindet der Boden unter allen falschen. Mitschüler laufen mit und irren sich auch: Der Menge folgen hilft nicht immer.
// Wer fällt, ist gleich wieder oben und liest, warum. Falsche Fragen kommen später noch einmal. Niemand scheidet aus.
import { stufeKurz } from './stufen.js';
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { createRennBeat } from './rennfx.js';
import { FAECHER_BW, fragenBW, nochmalBW, zeitBW, ausPaket, mitAlten, merkeAlte, meineFragen } from './bodenweg-fragen.js';

const X = 1, Y = 25, Z = 21, B = 4.7, ABST = 5.3, FARBEN = ['#2f7fe6', '#f0a321', '#22a56b', '#d9467e'], ANZAHL = 8, STREIFEN = { x0: X - 10.4, x1: X + 10.4, z0: Z - 1.2, z1: Z + 2.4 }, TZ = Z - 3.8;
export const PORTAL = { x: -18.5, z: 11.5 };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createBodenweg({ scene, camera, steuerung, ui, input, audio, ton, vib, zustand, sichern, statisten, jetons, modulVon = () => 1, paket = () => null, belohnung, blase }) {
  const G = new THREE.Group(); G.name = 'bodenweg'; G.userData.immer = true; scene.add(G);
  const rahmen = new THREE.MeshLambertMaterial({ color: '#f3f5fb' }), dunkel = new THREE.MeshLambertMaterial({ color: '#28325a' });
  const box = (b, h, t, m, x, y, z, ziel = G) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), m); k.position.set(x, y, z); k.receiveShadow = true; ziel.add(k); return k; };
  const streifen = new THREE.Group(); G.add(streifen); box(20.8, 0.5, 3.6, new THREE.MeshLambertMaterial({ color: '#c9d3ea' }), X, Y - 0.25, Z + 0.6, streifen); for (let i = -4; i <= 4; i++) box(0.08, 0.02, 3.6, new THREE.MeshLambertMaterial({ color: '#9fb0d4' }), X + i * 2.3, Y + 0.005, Z + 0.6, streifen); box(20.8, 0.03, 0.22, new THREE.MeshLambertMaterial({ color: '#ffd23f' }), X, Y + 0.008, Z - 1.09, streifen); box(21.1, 0.16, 3.9, rahmen, X, Y - 0.36, Z + 0.6, streifen);
  // Triebwerke unter der Arena: man sieht vom Hof aus, dass dort oben etwas schwebt
  const glut = new THREE.MeshBasicMaterial({ color: '#7fd4ff', transparent: true, opacity: 0.75 });
  for (const x of [-8, 0, 8]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.25, 0.9, 20), rahmen); k.position.set(X + x, Y - 0.9, Z + 0.6); streifen.add(k); const g = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 18, 1, true), glut); g.rotation.x = Math.PI; g.position.set(X + x, Y - 2.05, Z + 0.6); streifen.add(g); }
  const platten = FARBEN.map((f, i) => {
    const g = new THREE.Group(); G.add(g); const mat = new THREE.MeshLambertMaterial({ color: f, emissive: f, emissiveIntensity: 0.12 });
    box(B, 0.5, B, mat, 0, -0.25, 0, g); box(B + 0.2, 0.16, B + 0.2, rahmen, 0, -0.38, 0, g);
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 320; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const tafel = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); tafel.position.set(0, 1.95, -B / 2 - 0.15); g.add(tafel); box(4.8, 2.5, 0.12, rahmen, 0, 1.95, -B / 2 - 0.24, g);
    return { g, mat, cv, tex, i, x: 0, y: 0, vy: 0, pod: null, dreh: 0 };
  });
  const sPod = { ...STREIFEN, y1: Y };
  // Startplatz auf dem Hof: runde Platte mit Lichtsäule
  const P = new THREE.Group(); P.position.set(PORTAL.x, 0, PORTAL.z); scene.add(P);
  { const a = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.16, 40), dunkel); a.position.y = 0.08; a.receiveShadow = true; P.add(a); const r = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.06, 8, 48), new THREE.MeshBasicMaterial({ color: '#7fd4ff' })); r.rotation.x = Math.PI / 2; r.position.y = 0.17; P.add(r);
    steuerung.podeste.push({ x: PORTAL.x, z: PORTAL.z, r: 1.55, y1: 0.16 }); }
  const saeule = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 30, 32, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 v; uniform float t; void main(){ float s = 0.5 + 0.5 * sin(v.y * 60.0 - t * 5.0); gl_FragColor = vec4(0.5, 0.83, 1.0, (0.10 + 0.13 * s) * pow(1.0 - v.y, 2.2) * 1.5); }' })); saeule.position.y = 15.1; P.add(saeule);
  { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 200; const g = cv.getContext('2d'); g.fillStyle = '#1b2440'; g.fillRect(0, 0, 640, 200); g.strokeStyle = '#7fd4ff'; g.lineWidth = 12; g.strokeRect(6, 6, 628, 188); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 88px Nunito, system-ui, sans-serif'; g.fillText('BODEN WEG!', 320, 78, 580); g.fillStyle = '#ffd65a'; g.font = '800 38px Nunito, system-ui, sans-serif'; g.fillText('Quiz über dem Schulhof', 320, 150, 580);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; for (const r of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.84), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, 2.75, r ? -0.01 : 0.01); m.rotation.y = r; P.add(m); } }

  const pfeil = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 4), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); pfeil.rotation.x = Math.PI; pfeil.visible = false; pfeil.userData.immer = true; scene.add(pfeil);   // Pfeil über der eigenen Figur
  const pfeil2 = pfeil.clone(); pfeil2.material = new THREE.MeshBasicMaterial({ color: '#36e0d0', toneMapped: false }); pfeil2.userData.immer = true; scene.add(pfeil2);   // zweite Person am selben Gerät
  let A = null;   // laufende Runde
  const an = () => !!A;
  function tafelMalen(p, text, zustandT = '') {
    const g = p.cv.getContext('2d'), f = FARBEN[p.i]; g.fillStyle = zustandT === 'falsch' ? '#c9cedb' : '#ffffff'; g.fillRect(0, 0, 640, 320); g.fillStyle = zustandT === 'richtig' ? '#1e9e5a' : f; g.fillRect(0, 0, 640, 34);
    g.fillStyle = '#18203a'; g.textAlign = 'center'; g.textBaseline = 'middle'; let gr = 104, z = [text];
    for (; gr > 40; gr -= 5) { g.font = '900 ' + gr + 'px Nunito, system-ui, sans-serif'; z = [text]; if (g.measureText(text).width <= 590) break; const w = text.split(' '); if (w.length > 1) { const l = ['']; for (const x of w) { const v = (l[l.length - 1] + ' ' + x).trim(); if (g.measureText(v).width > 590 && l[l.length - 1]) l.push(x); else l[l.length - 1] = v; } z = l; if (l.length <= (gr > 76 ? 2 : gr > 52 ? 3 : 4) && l.every((q) => g.measureText(q).width <= 590)) break; } }
    z.forEach((t, i) => g.fillText(t, 320, 178 + (i - (z.length - 1) / 2) * gr * 1.06, 600)); p.tex.needsUpdate = true;
  }
  const podWeg = (o) => { const i = steuerung.podeste.indexOf(o); if (i >= 0) steuerung.podeste.splice(i, 1); };
  const podDa = (o) => { if (!steuerung.podeste.includes(o)) steuerung.podeste.push(o); };
  function plattenStellen(n) { platten.forEach((p) => { p.g.visible = p.i < n; p.x = X + (p.i - (n - 1) / 2) * ABST; p.y = Y; p.vy = 0; p.dreh = 0; p.g.position.set(p.x, Y, TZ); p.g.rotation.set(0, 0, 0); p.mat.emissiveIntensity = 0.12; podWeg(p.pod); p.pod = null; if (p.i < n) { p.pod = { x0: p.x - B / 2, x1: p.x + B / 2, z0: TZ - B / 2, z1: TZ + B / 2, y1: Y }; podDa(p.pod); } }); streifen.position.y = 0; podDa(sPod); }
  plattenStellen(4); podWeg(sPod); platten.forEach((p) => { podWeg(p.pod); tafelMalen(p, ['A', 'B', 'C', 'D'][p.i]); });

  // ---------- Auswahl ----------
  function wahl() {
    return new Promise((ok) => {
      const S = zustand(), M = S.merke.bodenweg = S.merke.bodenweg || { best: {} }; let f = M.f || 'ma', code = M.code || '', uhr = M.uhr !== false, duo = false;
      const eigen = ausPaket(paket(), 99).length >= 4 ? [{ id: 'eigen', name: '📝 Eure Klasse', themen: [{ code: 'EIGEN', kurz: '★', t: paket().titel }] }] : [], offen = Object.values(M.wieder || {}).reduce((a, l) => a + l.length, 0), meine = offen >= 4 ? [{ id: 'meine', name: '🔁 Meine Fragen', themen: [{ code: 'MEINE', kurz: String(offen), t: 'Was beim letzten Mal noch nicht saß' }] }] : [], FL = [...eigen, ...FAECHER_BW, ...meine];
      const zeig = () => {
        const F = FL.find((x) => x.id === f) || FL[0]; if (!F.themen.some((t) => t.code === code)) { const m = f === 'kp' ? null : F.themen.find((t) => t.kurz === (modulVon(f) > 9 ? stufeKurz(modulVon(f)) : 'M' + modulVon(f))); code = (m || F.themen[0]).code; } const T = F.themen.find((t) => t.code === code), best = M.best[code];
        const k = ui.ebeneAuf('bw', '<button type="button" class="ly-zu" aria-label="Schließen">✕</button><h2>Boden weg!</h2><p class="bw-regel">Lauf auf die richtige Antwort. Unter den falschen verschwindet der Boden.</p>' +
          '<div class="bw-fach">' + FL.map((x) => '<button type="button" data-f="' + x.id + '" class="' + (x.id === f ? 'an' : '') + '">' + x.name + '</button>').join('') + '</div><div class="bw-modul">' + (F.themen.length < 2 ? [] : F.themen).map((t) => '<button type="button" data-c="' + t.code + '" class="' + (t.code === code ? 'an' : '') + '">' + t.kurz + (M.best[t.code] ? '<i>⭐</i>' : '') + '</button>').join('') + '</div>' +
          '<p class="bw-thema"><b>' + esc(T.t) + (T.code === 'MEINE' ? ' · ' + T.kurz : '') + '</b>' + (best ? ' · Rekord ' + best + ' Punkte' : '') + '</p><div class="bw-uhr"><button type="button" data-u="1" class="' + (uhr ? 'an' : '') + '">⏱ Mit Uhr</button><button type="button" data-u="0" class="' + (uhr ? '' : 'an') + '">🧘 Ohne Uhr</button></div><div class="bw-uhr"><button type="button" data-d="0" class="' + (duo ? '' : 'an') + '">Allein</button><button type="button" data-d="1" class="' + (duo ? 'an' : '') + '">👥 Zu zweit an diesem iPad</button></div><button type="button" class="ly-btn ly-primaer bw-los">Los</button>');
        k.querySelector('.ly-zu').onclick = () => { ui.ebeneZu(); ok(null); };
        k.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { f = b.dataset.f; code = ''; ton('click'); zeig(); }; }); k.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { code = b.dataset.c; ton('click'); zeig(); }; }); k.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { uhr = b.dataset.u === '1'; ton('click'); zeig(); }; });
        k.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { duo = b.dataset.d === '1'; ton('click'); zeig(); }; });
        k.querySelector('.bw-los').onclick = () => { M.f = f; M.code = code; M.uhr = uhr; sichern(); ui.ebeneZu(); ok({ code, uhr: uhr || duo, duo, thema: T.t }); };
      }; zeig();
    });
  }

  // ---------- Mitspielende: Leute vom Hof ----------
  function leuteHolen() {
    const l = statisten.filter((x) => !x.weg && !x.parkt && !x.hof && !x.d.ballrunde && !x.d.skate && !x.d.eis && !(x.d.steht && x.d.steht[3] === 'sitzt') && x.p.z > 0 && x.p.z < 39).sort((a, b) => Math.hypot(a.p.x - PORTAL.x, a.p.z - PORTAL.z) - Math.hypot(b.p.x - PORTAL.x, b.p.z - PORTAL.z)).slice(0, 7);
    return l.map((x, i) => { x.quiz = true; if (x.f.pose) x.f.pose(null); x.f.blick(null); return { x, alt: x.p.clone(), rot: x.f.group.rotation.y, p: new THREE.Vector3(X - 7 + i * 2.3, Y + 3 + Math.random() * 3, Z + 0.4 + Math.random() * 1.2), vy: 0, koennen: 0.3 + ((i * 37) % 10) / 10 * 0.45, punkte: 0, ziel: null, yaw: Math.PI, wann: 0, tut: '' }; });
  }
  function leuteZurueck(l) { for (const n of l) { const x = n.x; x.quiz = false; x.p.copy(n.alt); x.p.y = 0; x.f.group.position.copy(x.p); x.f.group.rotation.set(0, n.rot, 0); x.h.x = x.p.x; x.h.z = x.p.z; if (x.d.steht) x.hof = { x: x.p.x, z: x.p.z, tut: 'zurueck', yaw: x.d.steht[2], da: false, t: 0 }; else x.f.spiele('Walk', { tempo: x.d.tempo / 1.4 }); } }
  const stehtAuf = (p, y = Y) => { if (Math.abs(p.y - y) > 0.6) return -1; return platten.findIndex((q) => q.pod && p.x > q.pod.x0 - 0.2 && p.x < q.pod.x1 + 0.2 && p.z > q.pod.z0 - 0.25 && p.z < q.pod.z1 + 0.25); };
  function leuteTick(dt) {
    for (const n of A.leute) { const g = n.x.f.group; let tut = 'Idle'; g.visible = true; for (const c of g.children) if (c.name !== 'fussschatten') c.visible = true; else c.visible = !n.vy;
      const boden = A.phase !== 'auf' && A.phase !== 'warum' ? true : (stehtAuf(n.p) >= 0);
      if (n.p.y > Y + 0.01 || !boden || n.vy) { n.vy -= 15 * dt; n.p.y += n.vy * dt; tut = 'fall'; if (boden && n.p.y <= Y && n.vy < 0 && n.p.y > Y - 1.2) { n.p.y = Y; n.vy = 0; } }
      else if (n.ziel && A.t > n.wann) { const dx = n.ziel.x - n.p.x, dz = n.ziel.z - n.p.z, d = Math.hypot(dx, dz); if (d < 0.15) { n.ziel = null; n.yaw = Math.PI + (Math.random() - 0.5) * 0.8; } else { const v = Math.min(4.6, d * 6); n.p.x += dx / d * v * dt; n.p.z += dz / d * v * dt; n.yaw = Math.atan2(dx, dz); tut = 'Run'; } }
      else if (n.jubel > 0) { n.jubel -= dt; tut = 'jubel'; }
      if (n.p.y < Y - 24) n.p.y = Y - 24;
      let dy = n.yaw - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * Math.min(1, dt * 9); g.rotation.x = tut === 'fall' && n.vy < -3 ? g.rotation.x + dt * n.wirbel : 0;
      if (n.tut !== tut) { n.tut = tut; if (tut === 'fall') { n.wirbel = (Math.random() - 0.5) * 6; } else n.x.f.spiele(tut === 'jubel' ? 'Tanzen' : tut, tut === 'Run' ? { tempo: 1 } : {}); } if (tut === 'fall' && n.x.f.standbild) n.x.f.standbild('Run', 0.34);
      g.position.copy(n.p); n.x.h.x = 1e5; n.x.f.update(dt); }
  }
  function leutePlanen() { const F = A.f, n = F.antworten.length; for (const q of A.leute) { q.jubel = 0; if (A.duo && q === A.duo.n) { q.ziel = null; q.um = 0; continue; } const gut = Math.random() < q.koennen; let w = gut ? F.richtig : Math.floor(Math.random() * n); const sp = platten[w]; q.wahl = w; q.ziel = new THREE.Vector3(sp.x + (Math.random() - 0.5) * 3.3, 0, TZ + (Math.random() - 0.35) * 3); q.wann = A.zeit * (0.18 + Math.random() * 0.5); q.um = !gut && Math.random() < 0.25 ? A.zeit * 0.8 : 0; } }

  // ---------- Anzeige ----------
  let hud = null;
  function hudBau() { hud = document.createElement('div'); hud.className = 'bw-hud'; hud.innerHTML = '<button type="button" class="bw-raus" aria-label="Beenden">✕</button><div class="bw-karte"><div class="bw-kopf"><span class="bw-nr"></span><span class="bw-pkt"></span></div><p class="bw-frage"></p><div class="bw-balken"><i></i></div><div class="bw-warum" hidden></div></div>'; document.body.appendChild(hud); document.body.classList.add('bw-an'); hud.querySelector('.bw-raus').onclick = () => ende(true); }
  const $ = (q) => hud.querySelector(q);
  function frageZeigen() { const f = A.f, mit = esc(f.frage).replace(/_{2,}/g, '<u></u>'); $('.bw-nr').textContent = f.nochmal ? '🔁 Noch einmal' : f.alt ? '🔁 Vom letzten Mal' : 'Frage ' + Math.min(ANZAHL, A.nr) + ' von ' + ANZAHL; $('.bw-frage').innerHTML = (f.hinweis ? '<small>' + esc(f.hinweis) + '</small>' : '') + mit; $('.bw-warum').hidden = true; $('.bw-karte').className = 'bw-karte'; punkteZeigen(); }
  // zu zweit: jede Seite hat ihre Farbknöpfe, die Figur läuft von selbst dorthin; umentscheiden geht bis zum Schluss
  function tippe(seite, i) { if (!A || !A.duo || A.phase !== 'frage' || i >= A.f.antworten.length) return; const D = A.duo, z = { x: platten[i].x + (seite ? 0.8 : -0.8), z: TZ + 0.4 }; if (D.wahl[seite] === i) return; D.wahl[seite] = i; D.t[seite] = A.t; if (seite) { D.n.ziel = new THREE.Vector3(z.x, 0, z.z); D.n.wann = 0; } else steuerung.fern = z; ton('klick'); knoepfe(); }
  function knoepfe() { if (!hud || !A.duo) return; hud.querySelectorAll('.bw-seite').forEach((s, k) => s.querySelectorAll('button').forEach((b, i) => { b.hidden = !A.f || i >= A.f.antworten.length; b.classList.toggle('an', A.duo.wahl[k] === i); })); }
  document.addEventListener('keydown', (e) => { if (!A || !A.duo || e.repeat) return; const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit7', 'Digit8', 'Digit9', 'Digit0'].indexOf(e.code); if (i >= 0) tippe(i > 3 ? 1 : 0, i % 4); });
  function punkteZeigen() { if (A.duo) { $('.bw-pkt').innerHTML = '<em class="l">' + A.punkte + '</em> : <em class="r">' + A.duo.punkte + '</em>'; return; } $('.bw-pkt').textContent = A.punkte + (A.serie > 1 ? '  🔥 ' + A.serie : ''); }

  // ---------- Ablauf ----------
  function naechste() {
    if (!A.schlange.length) { ende(false); return; }
    A.f = A.schlange.shift(); if (!A.f.nochmal) A.nr++; A.phase = 'frage'; A.t = 0; A.zeit = zeitBW(A.f, A.leicht); A.tick = 99; A.fest = 0;
    plattenStellen(A.f.antworten.length); platten.forEach((p) => { if (p.i < A.f.antworten.length) tafelMalen(p, A.f.antworten[p.i]); });
    if (A.duo) { A.duo.wahl = [null, null]; A.duo.t = [99, 99]; steuerung.fern = null; }
    frageZeigen(); leutePlanen(); knoepfe(); if (A.beat) A.beat.setStufe(A.serie > 2 ? 2 : 1); ton('pling');
  }
  function auf() {   // Boden weg!
    A.phase = 'auf'; A.t = 0; const r = A.f.richtig, ich = stehtAuf(steuerung.pos, steuerung.sprung.luft && steuerung.pos.y > Y ? steuerung.pos.y : Y); A.ok = ich === r; const f = A.f;
    if (!f.nochmal) A.runde.push({ f, ok: A.ok });
    podWeg(sPod); platten.forEach((p) => { if (p.i >= f.antworten.length) return; if (p.i === r) { p.mat.emissiveIntensity = 0.55; tafelMalen(p, '✓ ' + f.antworten[p.i], 'richtig'); } else { podWeg(p.pod); p.pod = null; p.dreh = (Math.random() - 0.5) * 1.6; } });
    ton('klack'); wucht.stoss(0.45); vib(25);
    for (const n of A.leute) if (stehtAuf(n.p) === r) { n.punkte += 100; n.jubel = 2.6; n.wahr = true; } else n.wahr = false;
    if (A.duo) { const D = A.duo, ok2 = stehtAuf(D.n.p) === r, erster = A.ok && ok2 ? (D.t[0] <= D.t[1] ? 0 : 1) : -1; steuerung.fern = null; D.ok = [A.ok, ok2]; if (A.ok) A.punkte += 100 + (erster === 0 ? 50 : 0); if (ok2) D.punkte += 100 + (erster === 1 ? 50 : 0); if (A.ok || ok2) { A.richtig++; ton('pling'); wucht.treffer(new THREE.Vector3(platten[r].x, Y + 0.1, TZ), 0.6, { farbe: '#8cf0b4', boden: true, n: 26, gross: 2.4 }); if (erster >= 0) ui.ansage(erster ? 'Rechts war schneller' : 'Links war schneller', erster ? '#36e0d0' : '#ffd23f', 1.1); } else if (!f.nochmal) A.schlange.splice(Math.min(2, A.schlange.length), 0, nochmalBW(f)); if (!A.ok || !ok2) A.falsch.push(f); A.runde.length = 0; }
    else if (A.ok) { A.serie++; A.richtig++; const p = (f.nochmal ? 60 : 100) + Math.min(5, A.serie - 1) * 20; A.punkte += p; ui.ansage('+' + p, '#ffd23f', 0.9); ton(A.serie > 2 ? 'melodie2' : 'pling'); if (A.serie >= 3) wucht.glanz('#ffd166'); wucht.treffer(new THREE.Vector3(platten[r].x, Y + 0.1, TZ), 0.6, { farbe: '#8cf0b4', boden: true, n: 26, gross: 2.4 }); if (A.beat) A.beat.setFlow(A.serie >= 3); }
    else { A.serie = 0; if (A.beat) A.beat.setFlow(false); A.falsch.push(f); if (!f.nochmal) A.schlange.splice(Math.min(2, A.schlange.length), 0, nochmalBW(f)); }
    punkteZeigen();
  }
  function warum() {
    A.phase = 'warum'; A.t = 0; const f = A.f; $('.bw-karte').className = 'bw-karte ' + (A.ok || (A.duo && A.duo.ok[1]) ? 'gut' : 'schade'); const w = $('.bw-warum'); w.hidden = false;
    w.innerHTML = '<b>' + (A.ok || (A.duo && A.duo.ok[1]) ? '✓ ' : 'Richtig: ') + esc(f.antworten[f.richtig]) + '</b><span>' + f.warum + '</span>' + '<button type="button">Weiter</button>'; w.querySelector('button').onclick = () => { if (A && A.phase === 'warum') zurueck(); }; A.weiterT = A.ok && !A.duo ? 3.2 : Math.max(6, Math.min(12, 3 + String(f.warum).replace(/<[^>]+>/g, '').length / 14));
  }
  function zurueck() {
    if (!A.schlange.length) { ende(false); return; }
    A.phase = 'zurueck'; A.t = 0; $('.bw-warum').hidden = true; platten.forEach((p) => { p.g.visible = false; }); podDa(sPod); streifen.position.y = 0;
    const p = steuerung.pos, L = steuerung.sprung;
    if (!A.ok || p.y < Y - 0.5) { steuerung.teleport(X + (Math.random() - 0.5) * 2, Z + 0.6, Math.PI); p.y = Y + 4; L.luft = true; L.vy = 0; } else { steuerung.teleport(p.x, Z + 0.4, Math.PI); p.y = Y + 1.6; L.luft = true; L.vy = 3; ton('sprung'); }
    A.leute.forEach((n, i) => { n.p.set(X - 7.5 + i * 2.4 + (Math.random() - 0.5), Y + (n.wahr ? 1.5 : 4 + Math.random() * 2), Z + 0.2 + Math.random() * 1.6); n.vy = n.wahr ? 2 : 0; n.ziel = null; n.jubel = 0; n.yaw = Math.PI; });
  }
  function tick(dt) {
    dt = Math.min(dt, 0.05); saeule.material.uniforms.t.value += dt; glut.opacity = 0.6 + Math.sin(saeule.material.uniforms.t.value * 7) * 0.18;
    if (!A) return; A.t += dt; const p = steuerung.pos;
    // feste Kamera: alle Tafeln und die eigene Figur immer im Bild
    const asp = camera.aspect || 1.4, breit = (A.f ? A.f.antworten.length : 4) * ABST + 1.5, weit = Math.max(12.2, breit / 2 / Math.tan((camera.fov * Math.PI) / 360) / asp + 4.5); A.weit += (weit - A.weit) * Math.min(1, dt * 3); camera.position.set(X + (p.x - X) * 0.1, Y + 3.2 + A.weit * 0.3, TZ + A.weit); camera.lookAt(X + (p.x - X) * 0.1, Y + 1.7, TZ - 1); steuerung.cam.yaw = Math.PI; pfeil.visible = true; pfeil.position.set(p.x, p.y + 2.25 + Math.sin(A.t * 5) * 0.08, p.z); pfeil.rotation.y += dt * 2; if (A.duo) { const q = A.duo.n.p; pfeil2.visible = true; pfeil2.position.set(q.x, q.y + 2.25 + Math.sin(A.t * 5 + 1) * 0.08, q.z); pfeil2.rotation.y += dt * 2; }
    if (steuerung.sitzt) steuerung.sitzt = false;
    if (A.phase === 'start') { if (A.t > 1.3) naechste(); }
    else if (A.phase === 'frage') {
      const ich = stehtAuf(p), F = A.f;
      platten.forEach((q) => { if (q.pod) q.mat.emissiveIntensity = q.i === ich ? 0.38 : 0.12; });
      for (const n of A.leute) if (n.um && A.t > n.um) { n.um = 0; const sp = platten[F.richtig]; n.ziel = new THREE.Vector3(sp.x + (Math.random() - 0.5) * 3, 0, TZ + (Math.random() - 0.3) * 2.6); }
      if (A.duo) { const D = A.duo; if (D.wahl[0] !== null && D.wahl[1] !== null && stehtAuf(p) === D.wahl[0] && stehtAuf(D.n.p) === D.wahl[1] && A.zeit - A.t > 1.6 && A.t - Math.max(...D.t) > 2) A.t = A.zeit - 1.6; }   // beide stehen: nicht länger warten
      if (A.uhr) { const rest = A.zeit - A.t; $('.bw-balken i').style.width = Math.max(0, rest / A.zeit * 100) + '%'; $('.bw-balken').classList.toggle('knapp', rest < 4); const s = Math.ceil(rest); if (s <= 3 && s > 0 && s !== A.tick) { A.tick = s; ton('klick'); ui.ansage(String(s), '#ffffff', 0.5); } if (rest <= 0) auf(); }
      else { if (ich >= 0 && ich === A.letzte && steuerung.tempo < 0.4 && !steuerung.sprung.luft) A.fest += dt; else A.fest = 0; A.letzte = ich; $('.bw-balken i').style.width = Math.min(100, A.fest / 2.2 * 100) + '%'; if (A.fest > 2.2) auf(); }
      if (p.y < Y - 5) { steuerung.teleport(X, Z + 0.6, Math.PI); p.y = Y + 4; steuerung.sprung.luft = true; steuerung.sprung.vy = 0; }   // danebengetreten: gleich wieder hoch, kostet nichts
    } else if (A.phase === 'auf') {
      platten.forEach((q) => { if (q.g.visible && !q.pod) { q.vy -= 16 * dt; q.y += q.vy * dt; q.g.position.y = q.y; q.g.rotation.z += q.dreh * dt; q.g.rotation.x += q.dreh * 0.6 * dt; } }); streifen.position.y -= dt * (6 + A.t * 16);
      if (A.t > 1.25) warum();
    } else if (A.phase === 'warum') { if (A.t > A.weiterT) zurueck(); }
    else if (A.phase === 'zurueck') { if (A.t > 1) naechste(); }
    if (A) leuteTick(dt);
  }
  async function start(code0 = null, fach = null, fertig = null) {
    if (A) return; if (fach) { const M = zustand().merke.bodenweg = zustand().merke.bodenweg || { best: {} }; if (M.f !== fach && (fach === 'kp' || M.f === 'kp')) { M.f = fach; M.code = ''; } } const w = fertig || (code0 ? { code: code0, uhr: true, thema: '' } : await wahl()); if (!w) return;
    const MB = zustand().merke.bodenweg = zustand().merke.bodenweg || { best: {} }, fr = w.code === 'MEINE' ? meineFragen(MB.wieder, ANZAHL) : mitAlten(w.code === 'EIGEN' ? ausPaket(paket(), ANZAHL) : fragenBW(w.code, ANZAHL), (MB.wieder || {})[w.code], ANZAHL); if (fr.length < 4) { ui.toast('Dazu gibt es noch zu wenige kurze Fragen.'); return; }
    A = { ...w, schlange: fr, nr: 0, f: null, phase: 'start', t: 0, punkte: 0, serie: 0, richtig: 0, gesamt: fr.length, falsch: [], runde: [], leute: leuteHolen(), weit: 22, woher: steuerung.pos.clone(), leicht: !!ui.leicht };
    if (w.duo) { const n = A.leute[3] || A.leute[0]; if (!n) { A.duo = null; } else { A.leute = [n, ...A.leute.filter((x) => x !== n).slice(0, 4)]; n.koennen = 0; A.duo = { n, wahl: [null, null], t: [99, 99], punkte: 0, ok: [false, false] }; steuerung.frei = false; } }
    steuerung.sprungAus(); steuerung.kameraAus = true; steuerung.teleport(X, Z + 0.6, Math.PI); steuerung.pos.y = Y + 6; steuerung.sprung.luft = true; steuerung.sprung.vy = 0; plattenStellen(4); platten.forEach((p) => { p.g.visible = false; podWeg(p.pod); p.pod = null; }); hudBau(); if (A.duo) { for (const s of [0, 1]) { const d = document.createElement('div'); d.className = 'bw-seite s' + s; d.innerHTML = '<b>' + (s ? 'Rechts' : 'Links') + '</b>' + FARBEN.map((f, i) => '<button type="button" style="--f:' + f + '" aria-label="' + (i + 1) + '"></button>').join(''); hud.appendChild(d); d.querySelectorAll('button').forEach((b, i) => { b.hidden = true; b.addEventListener('pointerdown', (e) => { e.preventDefault(); tippe(s, i); }); }); } document.body.classList.add('bw-duo'); } $('.bw-nr').textContent = w.thema; $('.bw-frage').textContent = w.duo ? 'Tippt auf eure Farbe!' : 'Lauf auf die richtige Antwort!'; wucht.glanz('#7fd4ff'); ton('melodie2');
    try { A.beat = createRennBeat(audio, { bpm: 118, grundtoene: [45, 41, 48, 43] }); A.beat.setStufe(1); A.beat.start(); if (A.beat.setLaut) A.beat.setLaut(0.16); } catch (e) { A.beat = null; }
  }
  function aufraeumen() { const R = A; A = null; pfeil.visible = pfeil2.visible = false; steuerung.fern = null; if (R.duo) steuerung.frei = true; document.body.classList.remove('bw-duo'); if (R.beat) R.beat.stop(); if (hud) { hud.remove(); hud = null; } document.body.classList.remove('bw-an'); leuteZurueck(R.leute); plattenStellen(4); platten.forEach((p) => { podWeg(p.pod); p.pod = null; tafelMalen(p, ['A', 'B', 'C', 'D'][p.i]); }); podWeg(sPod); steuerung.kameraAus = false; steuerung.teleport(PORTAL.x + 2.4, PORTAL.z + 1.4, 0.4); steuerung.kamera(0.016, true); return R; }
  function duoEnde(R, abbruch) {
    const a = R.punkte, b = R.duo.punkte, j = abbruch ? 0 : belohnung(R.richtig, R.gesamt), M = zustand().merke.bodenweg, d = new Date(), tag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (M.tag !== tag) { M.tag = tag; M.heute = 0; } const zahlt = j && M.heute < 4; if (zahlt) M.heute++; sichern();
    const offen = R.falsch.filter((f, i, l) => l.findIndex((g) => g.frage === f.frage) === i);
    const k = ui.ebeneAuf('bw', '<h2>' + (a === b ? 'Unentschieden!' : a > b ? 'Links gewinnt!' : 'Rechts gewinnt!') + '</h2><p class="bw-erg"><b>' + a + ' : ' + b + '</b></p>' + fragenListe(offen) + '<div class="bw-fuss"><button type="button" class="ly-btn" data-a="fertig">Zurück auf den Hof</button><button type="button" class="ly-btn ly-primaer" data-a="neu">Noch eine Runde</button></div>');
    if (zahlt) jetons(j, 'Boden weg!'); ui.konfetti(80); ton('melodie2'); k.querySelector('[data-a="fertig"]').onclick = () => ui.ebeneZu(); k.querySelector('[data-a="neu"]').onclick = () => { ui.ebeneZu(); start(null, null, { code: R.code, uhr: true, duo: true, thema: R.thema }); };
  }
  const fragenListe = (offen) => (offen.length ? '<h3>Hier lohnt sich ein zweiter Blick</h3><ul class="bw-liste">' + offen.map((f) => '<li><span>' + esc(f.frage).replace(/_{2,}/g, '…') + '</span><b>' + esc(f.antworten[f.richtig]) + '</b><small>' + f.warum + '</small></li>').join('') + '</ul>' : '');
  function ende(abbruch) {
    if (!A) return; const R = aufraeumen(); if (abbruch && R.nr < 3) return; if (R.duo) { duoEnde(R, abbruch); return; }
    const S = zustand(), M = S.merke.bodenweg, alt = M.best[R.code] || 0, neu = R.punkte > alt && R.code !== 'MEINE'; const erst = R.gesamt - R.falsch.filter((f) => !f.nochmal).length; if (neu && !abbruch) M.best[R.code] = R.punkte; M.runden = (M.runden || 0) + (abbruch ? 0 : 1); M.wieder = M.wieder || {}; for (const x of R.runde) { const c = x.f.von || R.code; M.wieder[c] = merkeAlte(M.wieder[c], [x]); if (!M.wieder[c].length) delete M.wieder[c]; } sichern();
    const platz = 1 + R.leute.filter((n) => n.punkte > R.punkte).length, d = new Date(), tag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (M.tag !== tag) { M.tag = tag; M.heute = 0; }
    const j = abbruch ? 0 : belohnung(erst, R.gesamt), zahlt = j && M.heute < 4; if (zahlt) M.heute++;
    const offen = R.falsch.filter((f, i, l) => l.findIndex((g) => g.frage === f.frage) === i);
    const k = ui.ebeneAuf('bw', '<h2>' + (erst === R.gesamt ? 'Alles richtig!' : erst + ' von ' + R.gesamt + ' richtig') + '</h2><p class="bw-erg"><b>' + R.punkte + '</b> Punkte' + (platz <= 4 ? ' · Platz ' + platz + ' von ' + (R.leute.length + 1) : '') + (neu && alt && !abbruch ? ' · <em>Neuer Rekord!</em>' : '') + '</p>' +
      fragenListe(offen) +
      '<div class="bw-fuss"><button type="button" class="ly-btn" data-a="fertig">Zurück auf den Hof</button><button type="button" class="ly-btn ly-primaer" data-a="neu">Noch eine Runde</button></div>');
    if (zahlt) jetons(j, 'Boden weg!'); if (erst === R.gesamt && !abbruch) ui.konfetti(90); ton(erst >= R.gesamt / 2 ? 'melodie2' : 'pling');
    k.querySelector('[data-a="fertig"]').onclick = () => ui.ebeneZu(); k.querySelector('[data-a="neu"]').onclick = () => { ui.ebeneZu(); start(); };
  }
  return { start, tick, aktiv: an, beenden: () => { if (A) ende(true); }, stand: () => A, plattenX: (i) => platten[i].x, TZ, Y };
}
