// 🏃 Kettenfangen (25.12.2026): Wer gefangen wird, fängt mit. Entweder fängst du an (Zeit, bis alle erwischt sind) oder du
// läufst weg (wie lange hältst du durch?). Die Mitspielenden sind die Leute vom Hof. Jetons gibt es dafür nicht.
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { createRennBeat } from './rennfx.js';

export const FELD = { x0: -29, x1: 12, z0: 4.5, z1: 37 };
const MITTE = { x: -8.5, z: 25 }, ZEIT = 75, NAH = 0.95;

// Beste Laufrichtung: zwölf Richtungen prüfen, die mit dem größten Abstand zu allen Fängern gewinnt (rein, für Tests)
export function fluchtWinkel(p, faenger, frei, zuletzt = null, w = FELD) {
  let best = 0, wert = -1e9;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a); let v = 0;
    for (const s of [1.4, 4.2]) { const x = p.x + dx * s, z = p.z + dz * s; if (x < w.x0 || x > w.x1 || z < w.z0 || z > w.z1) { v -= s < 2 ? 14 : 4; continue; } if (!frei(x, z)) v -= s < 2 ? 12 : 3;
      let d = 99; for (const f of faenger) d = Math.min(d, Math.hypot(f.x - x, f.z - z)); v += Math.min(d, 12) * (s < 2 ? 1 : 0.8); }
    if (zuletzt !== null) v += Math.cos(a - zuletzt) * 0.9; if (v > wert) { wert = v; best = a; } }
  return best;
}

const ROT = new THREE.Color('#ff4b3a'), GELB = new THREE.Color('#ffd23f');
export function createFangen({ scene, steuerung, ui, audio, ton, vib, zustand, sichern, statisten, frei }) {
  const ringG = new THREE.RingGeometry(0.46, 0.62, 32); ringG.rotateX(-Math.PI / 2);
  const ringe = new THREE.InstancedMesh(ringG, new THREE.MeshBasicMaterial({ color: '#ff4b3a', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), 9); ringe.count = 0; ringe.renderOrder = 3; ringe.frustumCulled = false; ringe.userData.immer = true; scene.add(ringe);
  const keilG = new THREE.ConeGeometry(0.16, 0.32, 4); keilG.rotateX(Math.PI); const keile = new THREE.InstancedMesh(keilG, new THREE.MeshBasicMaterial({ toneMapped: false, depthTest: false, transparent: true }), 9); keile.renderOrder = 8; keile.count = 0; keile.frustumCulled = false; keile.userData.immer = true; scene.add(keile);
  const linie = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), F = FELD, b = F.x1 - F.x0, t = F.z1 - F.z0; for (const [x, z, bb, tt] of [[(F.x0 + F.x1) / 2, F.z0, b, 0.12], [(F.x0 + F.x1) / 2, F.z1, b, 0.12], [F.x0, (F.z0 + F.z1) / 2, 0.12, t], [F.x1, (F.z0 + F.z1) / 2, 0.12, t]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(bb, tt), m); q.rotation.x = -Math.PI / 2; q.position.set(x, 0.13, z); linie.add(q); } } linie.visible = false; linie.userData.immer = true; scene.add(linie);
  const o = new THREE.Object3D(); let A = null, hud = null;
  const passt = (x, z) => { const [a, b] = steuerung.loese(x, z); return Math.hypot(a - x, b - z) < 0.12; };
  function leuteHolen() {
    const l = statisten.filter((x) => !x.weg && !x.parkt && !x.hof && !x.quiz && !x.d.ballrunde && !x.d.skate && !x.d.eis && !(x.d.steht && x.d.steht[3] === 'sitzt') && x.p.z > 0 && x.p.z < 39).sort((a, b) => Math.hypot(a.p.x - MITTE.x, a.p.z - MITTE.z) - Math.hypot(b.p.x - MITTE.x, b.p.z - MITTE.z)).slice(0, 7);
    return l.map((x, i) => { x.quiz = true; if (x.f.pose) x.f.pose(null); x.f.blick(null); x.h.x = 1e5; const w = i / l.length * 6.283 + 0.3; let px = MITTE.x + Math.sin(w) * 10, pz = MITTE.z + Math.cos(w) * 8.5; [px, pz] = steuerung.loese(px, pz); [px, pz] = steuerung.loese(px, pz);
      return { x, alt: x.p.clone(), p: new THREE.Vector3(px, 0, pz), rot: x.f.group.rotation.y, yaw: w + Math.PI, v: 0, tempo: 3.75 + ((i * 53) % 10) / 10 * 0.6, luft: 1, faengt: false, denk: Math.random() * 0.2, wohin: null, tut: '', jubel: 0, starr: 0 }; });
  }
  function zurueck(l) { for (const n of l) { const x = n.x; x.quiz = false; x.p.copy(n.p); x.p.y = 0; x.h.x = x.p.x; x.h.z = x.p.z; if (x.d.steht) x.hof = { x: n.alt.x, z: n.alt.z, tut: 'zurueck', yaw: x.d.steht[2], da: false, t: 0 }; else x.f.spiele('Walk', { tempo: x.d.tempo / 1.4 }); } }
  function hudBau() { hud = document.createElement('div'); hud.className = 'bw-hud fg-hud'; hud.innerHTML = '<button type="button" class="bw-raus" aria-label="Beenden">✕</button><div class="fg-nah"></div><div class="fg-karte"><b></b><span></span></div>'; document.body.appendChild(hud); document.body.classList.add('bw-an'); hud.querySelector('.bw-raus').onclick = () => ende(true); }
  const zeige = (a, b) => { const x = hud.querySelector('b'), y = hud.querySelector('span'); if (x.textContent !== a) x.textContent = a; if (y.textContent !== b) y.textContent = b; };
  async function start(modus0 = null) {
    if (A || !frei()) return; const M = zustand().merke.fangen = zustand().merke.fangen || {}; let modus = modus0;
    if (!modus) { const w = await ui.waehle(['Ich fange' + (M.jagd ? ' · Rekord ' + M.jagd + ' s' : ''), 'Ich laufe weg' + (M.lauf ? ' · Rekord ' + M.lauf + ' s' : ''), 'Doch nicht'], 'Kettenfangen: Wer gefangen wird, fängt mit.', { fest: true }); ui.dialogZu(); if (w == null || w === 2) return; modus = w === 0 ? 'jagd' : 'lauf'; }
    const leute = leuteHolen(); if (leute.length < 3) { leute.forEach((n) => { n.x.quiz = false; n.x.h.x = n.x.p.x; }); ui.toast('Gerade sind zu wenige Leute auf dem Hof.'); return; }
    steuerung.sprungAus(); let [x, z] = steuerung.loese(MITTE.x, MITTE.z); steuerung.teleport(x, z, 0); A = { modus, leute, t: -3.2, ich: modus === 'jagd', gef: 0, n: 99, starr: 0, raus: 0 };
    if (modus === 'lauf') { const f = leute[Math.floor(Math.random() * leute.length)]; f.faengt = true; }
    linie.visible = true; hudBau(); try { A.beat = createRennBeat(audio, { bpm: 132, grundtoene: [43, 46, 41, 48] }); A.beat.setStufe(1); A.beat.start(); if (A.beat.setLaut) A.beat.setLaut(0.16); } catch (e) { A.beat = null; }
  }
  function fang(n, wer) { n.faengt = true; n.starr = 1.1; n.wohin = null; A.gef++; ton('klack'); wucht.treffer(new THREE.Vector3(n.p.x, n.p.y + 1, n.p.z), wer === 'ich' ? 0.6 : 0.35, { farbe: '#ff8a5c', n: 18 }); if (wer === 'ich') { vib(25); ui.ansage('Gefangen!', '#ffd23f', 0.8); } if (A.beat) A.beat.setStufe(A.gef > A.leute.length / 2 ? 2 : 1); }
  function tick(dt) {
    if (!A) return; dt = Math.min(dt, 0.05); const vor = A.t; A.t += dt; const p = steuerung.pos;
    if (A.t < 0) { const s = Math.ceil(-A.t); if (s !== A.n && s <= 3) { A.n = s; ton('klick'); ui.ansage(String(s), '#ffffff', 0.7); } const [x, z] = [p.x, p.z]; if (Math.hypot(x - MITTE.x, z - MITTE.z) > 2.5) steuerung.teleport(MITTE.x, MITTE.z, steuerung.yaw); zeige(A.modus === 'jagd' ? 'Du fängst!' : 'Lauf weg!', 'Wer gefangen wird, fängt mit.'); }
    else if (vor < 0) { ton('anpfiff'); ui.ansage('Los!', '#8dff8a', 0.8); }
    p.x = Math.max(FELD.x0, Math.min(FELD.x1, p.x)); p.z = Math.max(FELD.z0, Math.min(FELD.z1, p.z));
    const F = A.leute.filter((n) => n.faengt), R = A.leute.filter((n) => !n.faengt), jag = F.map((n) => n.p); if (A.ich) jag.push(p);
    for (const n of A.leute) { const g = n.x.f.group; let ziel = 0;
      if (n.starr > 0) n.starr -= dt; else if (A.t > 0) {
        if ((n.denk -= dt) <= 0) { n.denk = 0.16 + Math.random() * 0.08;
          if (n.faengt) { let b = null, w = null, bw = 1e9; const l = R.map((r) => [r.p, r]); if (!A.ich) l.push([p, null]); for (const [q, r] of l) { const d = Math.hypot(q.x - n.p.x, q.z - n.p.z) + F.filter((m) => m !== n && m.ziel === (r || 'ich')).length * 4 + (n.satt === (r || 'ich') && A.t < n.sattBis ? 12 : 0) + (r ? 0 : 1.5 - Math.min(5, A.t * 0.12)); if (d < bw) { bw = d; b = q; w = r || 'ich'; } }
            if (w !== n.ziel) { n.ziel = w; n.seit = A.t; } else if (A.t - n.seit > 5) { n.satt = w; n.sattBis = A.t + 5; n.seit = A.t; }   // bringt die Jagd nichts: anderes Ziel
            if (b) { n.wohin = Math.atan2(b.x - n.p.x, b.z - n.p.z); if (!passt(n.p.x + Math.sin(n.wohin) * 0.9, n.p.z + Math.cos(n.wohin) * 0.9)) { n.seite = n.seite || (Math.random() < 0.5 ? 1 : -1); for (const k of [0.6, 1.1, 1.6]) { const a = n.wohin + n.seite * k; if (passt(n.p.x + Math.sin(a) * 0.9, n.p.z + Math.cos(a) * 0.9)) { n.wohin = a; break; } } } else n.seite = 0; } else n.wohin = null; }
          else { let d = 99; for (const q of jag) d = Math.min(d, Math.hypot(q.x - n.p.x, q.z - n.p.z)); n.nah = d; n.wohin = d < 11 ? fluchtWinkel(n.p, jag, passt, n.wohin) : null; } }
        if (n.wohin !== null) { n.luft = Math.max(0, Math.min(1, n.luft + dt * (n.nah < 3 && !n.faengt ? -0.5 : 0.22))); ziel = n.faengt ? n.tempo * 1.07 : n.tempo * (n.nah < 3 && n.luft > 0.05 ? 1.13 : 0.92); } }
      n.v += (ziel - n.v) * Math.min(1, dt * 7);
      if (n.v > 0.2 && n.wohin !== null) { let nx = n.p.x + Math.sin(n.yaw) * n.v * dt, nz = n.p.z + Math.cos(n.yaw) * n.v * dt; [nx, nz] = steuerung.loese(nx, nz); n.p.x = Math.max(FELD.x0, Math.min(FELD.x1, nx)); n.p.z = Math.max(FELD.z0, Math.min(FELD.z1, nz)); let dy = n.wohin - n.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); n.yaw += dy * Math.min(1, dt * 9); }
      else { let dy = Math.atan2(p.x - n.p.x, p.z - n.p.z) - n.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); n.yaw += dy * Math.min(1, dt * 4); }
      const tut = n.v > 0.6 ? 'Run' : 'Idle'; if (tut !== n.tut) { n.tut = tut; n.x.f.spiele(tut, tut === 'Run' ? { tempo: 1.05 } : {}); }
      g.visible = true; for (const c of g.children) c.visible = true; g.position.copy(n.p); g.rotation.set(0, n.yaw, 0); n.x.p.copy(n.p); n.x.h.x = 1e5; n.x.f.update(dt); }
    if (A.t > 0) {
      for (const n of A.leute) if (!n.faengt) { if (A.ich && p.y < 1.3 && Math.hypot(n.p.x - p.x, n.p.z - p.z) < NAH) { fang(n, 'ich'); A.selbst = (A.selbst || 0) + 1; } else { const j = F.find((m) => m.starr <= 0 && Math.hypot(m.p.x - n.p.x, m.p.z - n.p.z) < NAH * 0.8); if (j) fang(n, j); } }
      if (!A.ich) { const j = F.find((m) => m.starr <= 0 && p.y < 1.1 && Math.hypot(m.p.x - p.x, m.p.z - p.z) < NAH * 0.78); if (j) { wucht.treffer(new THREE.Vector3(p.x, p.y + 1, p.z), 0.7, { farbe: '#ff8a5c', n: 24 }); vib(40); ende(false, false); return; } }
      if (!A.ich) { let d = 99; for (const m of F) if (m.starr <= 0) d = Math.min(d, Math.hypot(m.p.x - p.x, m.p.z - p.z)); hud.querySelector('.fg-nah').style.opacity = Math.max(0, Math.min(1, (5.5 - d) / 4)).toFixed(2); }
      const rest = A.leute.filter((n) => !n.faengt).length, s = A.t.toFixed(1).replace('.', ',') + ' s';
      zeige(A.modus === 'jagd' ? 'Noch ' + rest : F.length + (F.length === 1 ? ' Person fängt' : ' Leute fangen'), s);
      if (A.modus === 'jagd' && !rest) { ende(false, true); return; } if (A.modus === 'lauf' && (A.t > ZEIT || !rest)) { ende(false, true); return; } if (A.modus === 'jagd' && A.t > 150) { ende(false, false); return; }
    }
    let k = 0; const setz = (x, y, z, rot = true) => { o.position.set(x, y + 0.13, z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); if (!rot) { o.scale.setScalar(1e-4); o.updateMatrix(); } ringe.setMatrixAt(k, o.matrix); o.scale.setScalar(1); keile.setColorAt(k, rot ? ROT : GELB); o.position.y = y + 2.25 + Math.sin(A.t * 6 + k) * 0.06; o.rotation.y = A.t * 2; o.updateMatrix(); keile.setMatrixAt(k, o.matrix); k++; };
    for (const n of A.leute) if (n.faengt || A.ich) setz(n.p.x, 0, n.p.z, n.faengt); if (A.ich) setz(p.x, p.y, p.z); if (keile.instanceColor) keile.instanceColor.needsUpdate = true; ringe.count = keile.count = k; ringe.instanceMatrix.needsUpdate = keile.instanceMatrix.needsUpdate = true;
  }
  function ende(abbruch, gewonnen = false) {
    if (!A) return; const R = A; A = null; if (R.beat) R.beat.stop(); ringe.count = keile.count = 0; linie.visible = false; if (hud) { hud.remove(); hud = null; } document.body.classList.remove('bw-an'); zurueck(R.leute); if (abbruch) return;
    const M = zustand().merke.fangen, s = Math.round(R.t * 10) / 10, alt = M[R.modus], jagd = R.modus === 'jagd', neu = jagd ? gewonnen && (!alt || s < alt) : !alt || s > alt; if (neu) M[R.modus] = s; M.runden = (M.runden || 0) + 1; sichern(); const zt = String(s).replace('.', ',');
    const uebrig = R.leute.filter((n) => !n.faengt).length, k = ui.ebeneAuf('bw', '<h2>' + (jagd ? (gewonnen ? 'Alle gefangen!' : 'Zeit um!') : gewonnen ? 'Nicht zu kriegen!' : 'Erwischt!') + '</h2><p class="bw-erg"><b>' + zt + ' s</b>' + (jagd ? ' · ' + (R.selbst || 0) + ' selbst gefangen' : gewonnen ? (uebrig ? ' · bis zum Schluss durchgehalten' : ' · als Letzte·r übrig') : ' · noch ' + uebrig + ' übrig') + (neu && alt ? ' · <em>Neuer Rekord!</em>' : alt ? ' · Rekord ' + String(M[R.modus]).replace('.', ',') + ' s' : '') + '</p>' +
      '<div class="bw-fuss"><button type="button" class="ly-btn" data-a="fertig">Fertig</button><button type="button" class="ly-btn" data-a="um">' + (jagd ? 'Jetzt weglaufen' : 'Jetzt fangen') + '</button><button type="button" class="ly-btn ly-primaer" data-a="neu">Noch einmal</button></div>');
    ton(gewonnen ? 'melodie2' : 'klack'); if (gewonnen) ui.konfetti(70);
    for (const [a, m] of [['neu', R.modus], ['um', jagd ? 'lauf' : 'jagd']]) k.querySelector('[data-a="' + a + '"]').onclick = () => { ui.ebeneZu(); start(m); }; k.querySelector('[data-a="fertig"]').onclick = () => ui.ebeneZu();
  }
  return { start, tick, aktiv: () => !!A, beenden: () => ende(true), stand: () => A };
}
