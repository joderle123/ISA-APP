// Lycée-Simulator – Menschen: Quaternius „Ultimate Modular Men/Women“ (CC0) mit Skelett und Bewegungen
// (Idle, Walk, Run, Wave, Interact …). Wie in RESPAWN (respawn/figur3d.js) werden die Material-Farben in die Eckpunkte
// geschrieben, damit alle Figuren das Toon-Material des Spiels tragen und sich umfärben lassen (Haut, Haar, Kleidung).
// Hier eigene Fassung, weil die Frauen-Datei Materialnamen mit Endungen hat („Skin.003“) und eigene Haarfarben.
//   const f = await ladePerson(veil, { modell: 'frauen', stil: 'Casual', haut, haar, oben, unten, schuhe })
//   f.group · f.spiele('Walk') · f.update(dt)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import BEWEGUNGEN from './bewegungen.json';   // Mixamo-Bewegungen (vom Nutzer, 20.11.), auf das Quaternius-Skelett übertragen – tools/lycee/mixamo/
// Zusätzliche Bewegungen für alle Figuren: Skaten, Elfmeter, SitzenReden (nur Oberkörper – die Beine macht sitzen()), Jubeln, Tanzen
let _zusatz = null;
function zusatzClips() {
  if (_zusatz) return _zusatz;
  _zusatz = Object.values(BEWEGUNGEN).map((b) => {
    const n = Math.round(b.dauer * b.fps) + 1, t = new Float32Array(n); for (let i = 0; i < n; i++) t[i] = i / b.fps;
    const tracks = [];
    b.knochen.forEach((k, i) => { if (b.name === 'SitzenReden' && /Leg|Foot|Hips/.test(k)) return; if (b.q[i].length !== n * 4) return; tracks.push(new THREE.QuaternionKeyframeTrack(k + '.quaternion', t, Float32Array.from(b.q[i]))); });
    return new THREE.AnimationClip(b.name, b.dauer, tracks);
  });
  return _zusatz;
}
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { figurMaterial, ruheAttribut, STOFF } from './figurstoff.js';
import { baueFrisur, baueBrauen } from './frisur.js';
import { baueRuecken, baueHals, baueHuefte } from './ruecken.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import menschenBin from './modelle/menschen.glb';   // = respawn/modelle/menschen.glb, mit Meshopt gepackt
import frauenBin from './modelle/frauen.glb';

const DATEN = { menschen: menschenBin, frauen: frauenBin };
const cache = new Map();
const KASTEN = new Map();   // Größe je Modell + Teile-Kombination (ladePerson)
const puffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const roh = (n) => String(n || '').replace(/\.\d+$/, '');
const FLAGGE = { Skin: 1, Skin_Darker: 1, Face: 2, Eye: 2, Eyebrows: 2 };
const HAAR = /^(Hair|Hair_Brown|Hair_Blond|Hair_White|Eyebrows|Moustache)$/;

// Weiche Normalen: die Modelle sind kantig schattiert (jedes Dreieck eine Fläche). Eckpunkte an derselben Stelle bekommen
// die gemittelte Richtung, außer an echten Kanten (Kragen, Sohle). Einmal je Modellteil, danach gemerkt.
const GLATT = new WeakMap();
function glatteNormalen(g) {
  if (GLATT.has(g)) return GLATT.get(g);
  const p = g.attributes.position, alt = g.attributes.normal, ix = g.index, n = p.count, m = ix ? ix.count : n;
  const orte = new Map(), ort = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * 4000) + '|' + Math.round(p.getY(i) * 4000) + '|' + Math.round(p.getZ(i) * 4000); let o = orte.get(k); if (o === undefined) { o = orte.size; orte.set(k, o); } ort[i] = o; }
  const flaechen = Array.from({ length: orte.size }, () => []), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < m; i += 3) {
    const [x, y, z] = ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2];
    a.fromBufferAttribute(p, x); b.fromBufferAttribute(p, y); c.fromBufferAttribute(p, z); b.sub(a); c.sub(a); b.cross(c);   // Länge = doppelte Fläche (Gewicht)
    const l = b.length(); if (l < 1e-14) continue; const f = [b.x, b.y, b.z, l]; flaechen[ort[x]].push(f); flaechen[ort[y]].push(f); flaechen[ort[z]].push(f);
  }
  const neu = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a.fromBufferAttribute(alt, i).normalize(); let sx = 0, sy = 0, sz = 0;
    for (const f of flaechen[ort[i]]) if ((f[0] * a.x + f[1] * a.y + f[2] * a.z) / f[3] > 0.25) { sx += f[0]; sy += f[1]; sz += f[2]; }
    b.set(sx, sy, sz); if (b.lengthSq() < 1e-20) b.copy(a); else b.normalize(); b.toArray(neu, i * 3);
  }
  const r = new THREE.BufferAttribute(neu, 3); GLATT.set(g, r); return r;
}

function baustein(o) {
  for (let n = o; n; n = n.parent) {
    const m = /^([A-Za-z0-9]+)_(Head|Body|Legs|Feet|Pants)/.exec(n.name || '');
    if (m) return { stil: m[1], teil: m[2] === 'Pants' ? 'Legs' : m[2] };
  }
  return null;
}

// Bodenhöhe der Spielwelt (setzt spiel.js): fn(x, z) in Metern, nur für Figuren direkt in dieser Szene
export const BODEN = { fn: null, szene: null };
export async function ladePerson(veil, { modell = 'menschen', stil = 'Casual', haut, haar, oben, unten, schuhe, hoehe = 1.72, frisur = null, kopf = null, kopfFarbe = null, brille = null, brilleArt = null, ruecken = null, rueckenFarbe = null, hals = null, halsFarbe = null, huefte = null, huefteFarbe = null, winter = null } = {}) {
  if (!cache.has(modell)) cache.set(modell, new Promise((ok, nein) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(puffer(DATEN[modell]), '', ok, nein)));
  const gltf = await cache.get(modell);
  const mat = figurMaterial(veil);
  const group = skClone(gltf.scene);
  const teile = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const name = roh(o.material && o.material.name);
    const farbe = o.material && o.material.color ? o.material.color.clone() : new THREE.Color(1, 1, 1);
    const bau = baustein(o);
    teile.push({ mesh: o, name, farbe, bau });
  });
  // nur der gewählte Stil (je Teil anderer Stil möglich: stil = { Head, Body, Legs, Feet })
  const will = (t) => (typeof stil === 'string' ? stil : (stil[t] || stil.alle));
  // winter = { Body: 'Casual', Legs: 'Punk' }: diese Teile zusätzlich laden (versteckt) – f.saison(true) zieht sie an (Pulli, lange Hose im Schnee)
  if (winter) {   // nur Teile tauschen, die es im Modell wirklich gibt (sonst bliebe nur der Kopf)
    const da = new Set(teile.filter((t) => t.bau).map((t) => t.bau.stil + '|' + t.bau.teil));
    winter = Object.fromEntries(Object.entries(winter).filter(([teil, st]) => da.has(st + '|' + teil) && st !== will(teil)));
    if (!Object.keys(winter).length) winter = null;
  }
  for (let i = teile.length - 1; i >= 0; i--) {
    const t = teile[i];
    if (t.bau && winter && winter[t.bau.teil] && winter[t.bau.teil] !== will(t.bau.teil) && t.bau.stil === winter[t.bau.teil]) { t.alt = true; continue; }
    if (!t.bau || t.bau.stil !== will(t.bau.teil)) { if (t.mesh.parent) t.mesh.parent.remove(t.mesh); teile.splice(i, 1); continue; }
    if (winter && winter[t.bau.teil] && winter[t.bau.teil] !== will(t.bau.teil)) t.sommer = true;
  }
  // Hauptstoff je Teil = Material mit den meisten Eckpunkten (ohne Haut, Haar, Augen)
  const haupt = {};
  for (const t of teile) {
    if (/^Skin/.test(t.name) || HAAR.test(t.name) || t.name === 'Eye') continue;
    const n = t.mesh.geometry.attributes.position.count, k = (t.alt ? 'w|' : '') + t.bau.teil;
    if (!haupt[k] || n > haupt[k].n) haupt[k] = { name: t.name, n, mesh: t.mesh };
  }
  const ziel = { Body: oben, Legs: unten, Feet: schuhe };
  group.updateMatrixWorld(true);
  // Augen heißen je Modell „Eye“ oder „Brown“: kleine Fläche im Kopf (48–56 Eckpunkte)
  const artVon = (t, n) => (/^Skin/.test(t.name) ? STOFF.haut : t.bau.teil === 'Head' && (t.name === 'Eye' || (t.name === 'Brown' && n < 60)) ? STOFF.auge : t.bau.teil === 'Head' && n <= 80 && HAAR.test(t.name) ? STOFF.braue : HAAR.test(t.name) || (t.bau.teil === 'Head' && n > 2000) ? STOFF.haar : t.bau.teil === 'Body' ? STOFF.jersey : t.bau.teil === 'Legs' ? STOFF.hose : t.bau.teil === 'Feet' ? STOFF.schuh : STOFF.ohne);
  for (const t of teile) {
    const roheForm = t.mesh.geometry, g = t.mesh.geometry = roheForm.clone(), n = g.attributes.position.count;
    if (g.attributes.normal) g.setAttribute('normal', glatteNormalen(roheForm));
    const art = artVon(t, n);
    g.setAttribute('aRuhe', ruheAttribut(t.mesh, roheForm, art)); g.setAttribute('aGes', new THREE.BufferAttribute(new Int8Array(n * 4), 4, true));
    let c;
    if (art === STOFF.auge && haut) c = new THREE.Color(haut);
    else if (t.name === 'Skin' && haut) c = new THREE.Color(haut);
    else if (t.name === 'Skin_Darker' && haut) c = new THREE.Color(haut).multiplyScalar(0.9);
    else if (HAAR.test(t.name) && haar) c = new THREE.Color(haar);
    else if (t.name === 'Eye') c = new THREE.Color('#1b1d26');
    else if (ziel[t.bau.teil] && haupt[(t.alt ? 'w|' : '') + t.bau.teil] && haupt[(t.alt ? 'w|' : '') + t.bau.teil].mesh === t.mesh) c = new THREE.Color(ziel[t.bau.teil]);
    else c = t.farbe.clone().multiplyScalar(1.5);
    const col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    // Winterjacke mit kurzen Ärmeln: der nackte Unterarm wird zum langen Shirt darunter (Hände bleiben Haut)
    if (t.alt && t.bau.teil === 'Body' && /^Skin/.test(t.name) && t.mesh.isSkinnedMesh && oben) {
      const sc = new THREE.Color('#d9dee6');   // neutrales helles Shirt: ein abgedunkeltes Orange sah aus wie Haut
      const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, kn = t.mesh.skeleton.bones;
      for (let i = 0; i < n; i++) { let b = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; b = si.getComponent(i, j); } } if (/^(Upper|Lower)Arm/i.test(kn[b].name)) { col[i * 3] = sc.r; col[i * 3 + 1] = sc.g; col[i * 3 + 2] = sc.b; } }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aWind', new THREE.BufferAttribute(new Float32Array(n).fill(art === STOFF.auge ? 1 : art === STOFF.braue ? 2 : FLAGGE[t.name] || 0), 1));
    t.mesh.material = mat; t.mesh.castShadow = true; t.mesh.receiveShadow = false; t.mesh.frustumCulled = false;
  }
  // Gesicht lebt: Lid, Lächeln, Blick und Mund stehen als kleine Werte an den Eckpunkten des Kopfes (figurstoff.js malt danach)
  let AUGEN = null; const GES = [0, 0, 0, 0], gesAlt = [9, 9, 9, 9];
  const augenSuchen = () => {
    AUGEN = [];
    group.traverse((o) => {
      const r = o.isMesh && o.geometry && o.geometry.attributes.aRuhe, a = r && o.geometry.attributes.aGes; if (!a) return;
      const idx = []; for (let i = 0; i < r.count; i++) { const w = r.getW(i) * 10; if (w > 0.5 && w < 2.5 && r.getY(i) * 2 > 1.5 && Math.abs(r.getX(i)) * 2 < 0.14) idx.push(i); }
      if (idx.length) AUGEN.push({ attr: a, idx });
    });
  };
  const gesichtSetzen = (lid, lach, blick, mund) => {
    GES[0] = lid; GES[1] = lach; GES[2] = blick; GES[3] = mund;
    if (GES.every((v, i) => Math.abs(v - gesAlt[i]) < 0.04)) return;
    for (let i = 0; i < 4; i++) gesAlt[i] = GES[i];
    for (const A of AUGEN) { for (const i of A.idx) A.attr.setXYZW(i, lid, lach, blick, mund); A.attr.needsUpdate = true; }
  };
  group.updateMatrixWorld(true);
  // Größe der Figur: SkinnedMesh.computeBoundingBox rechnet jeden Eckpunkt durch die Knochen – teuer. Das Ergebnis hängt nur vom Modell
  // und den gewählten Teilen ab (nicht von Farben), also je Kombination einmal rechnen und merken.
  const kastenKey = modell + '|' + teile.map((t) => t.mesh.name + ':' + t.mesh.geometry.attributes.position.count).join(',');
  let kasten = KASTEN.get(kastenKey);
  if (kasten) { teile.forEach((t, i) => { t.mesh.boundingBox = kasten.teile[i].clone(); }); kasten = kasten.box.clone(); }
  else {
    kasten = new THREE.Box3(); const boxen = [];
    for (const t of teile) { t.mesh.computeBoundingBox(); boxen.push(t.mesh.boundingBox.clone()); kasten.union(t.mesh.boundingBox.clone().applyMatrix4(t.mesh.matrixWorld)); }
    KASTEN.set(kastenKey, { box: kasten.clone(), teile: boxen });
  }
  const h = kasten.max.y - kasten.min.y, kugel = new THREE.Sphere();
  // Sichtprüfung je Teil: großzügige Kugel um die ganze Figur (Arme, Sitzen, Sprünge passen hinein). Vorher wurden alle
  // Figuren immer gezeichnet – auch hinter der Kamera und in der Schattenkarte.
  {
    kasten.getBoundingSphere(kugel); kugel.radius *= 1.45;
    const inv = new THREE.Matrix4(), sk = new THREE.Vector3();
    for (const t of teile) {
      inv.copy(t.mesh.matrixWorld).invert(); t.mesh.getWorldScale(sk);
      const lokal = new THREE.Sphere(kugel.center.clone().applyMatrix4(inv), kugel.radius / Math.max(sk.x, sk.y, sk.z, 1e-6));
      if (t.mesh.isSkinnedMesh) t.mesh.boundingSphere = lokal; else t.mesh.geometry.boundingSphere = lokal;
      t.mesh.frustumCulled = true;
    }
  }
  if (h > 0.1) group.scale.multiplyScalar(hoehe / h);
  const huelle = new THREE.Group(); huelle.add(group); let bodenAn = false;
  const anKopf = (teil) => {
    let kb = null; group.traverse((o) => { if (o.isBone && /^head$/i.test(o.name)) kb = o; }); if (!kb) return;
    huelle.updateMatrixWorld(true); const wq = new THREE.Quaternion(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), gs = new THREE.Vector3();
    huelle.getWorldQuaternion(wq); kb.getWorldQuaternion(bq); kb.getWorldScale(bs); huelle.getWorldScale(gs); teil.quaternion.copy(bq.invert().multiply(wq)); teil.scale.setScalar(gs.x / (bs.x || 1)); kb.add(teil);
  };
  if (modell === 'frauen') anKopf(baueBrauen(haar || '#3a2a1c', mat));
  // Frisur und Kopfbedeckung (wie RESPAWN): an den Kopfknochen, in Ruhelage ausgerichtet; deckt sie den Kopf, fällt das kurze Haar weg
  if (frisur || kopf || brille) {
    let kb = null; group.traverse((o) => { if (o.isBone && /^head$/i.test(o.name)) kb = o; });
    const fr = kb ? baueFrisur({ hair: haar, hairStyle: frisur, schmal: modell === 'frauen', top: oben, head: kopf, headColor: kopfFarbe || oben, glasses: brille, glassesStyle: brilleArt }, mat) : null;
    if (fr) {
      huelle.updateMatrixWorld(true);
      const wq = new THREE.Quaternion(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), gs = new THREE.Vector3();
      huelle.getWorldQuaternion(wq); kb.getWorldQuaternion(bq); kb.getWorldScale(bs); huelle.getWorldScale(gs);
      fr.quaternion.copy(bq.invert().multiply(wq));
      fr.scale.setScalar(gs.x / (bs.x || 1));
      kb.add(fr);
      if (fr.userData.deckt) for (const t of teile) if (t.bau.teil === 'Head' && /^Hair/.test(t.name)) t.mesh.visible = false;
    }
  }
  // Rücken-Teil aus der Garderobe (ruecken.js): am Brustknochen, in Ruhelage ausgerichtet wie die Frisur
  let rueckenTeil = null, rkT = 0;
  if (ruecken) {
    let cb = null; group.traverse((o) => { if (o.isBone && /^chest$/i.test(o.name)) cb = o; });
    const rk = cb ? baueRuecken(ruecken, rueckenFarbe, mat) : null;
    if (rk) {
      huelle.updateMatrixWorld(true);
      const wq = new THREE.Quaternion(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), gs = new THREE.Vector3();
      huelle.getWorldQuaternion(wq); cb.getWorldQuaternion(bq); cb.getWorldScale(bs); huelle.getWorldScale(gs);
      const halter = new THREE.Group(); halter.quaternion.copy(bq.invert().multiply(wq)); halter.scale.setScalar(gs.x / (bs.x || 1));
      halter.add(rk); cb.add(halter); rueckenTeil = rk;   // rk schwingt beim Laufen leicht (update)
    }
  }
  // Hals- und Hüft-Teil aus der Garderobe (Schal, Kette, Fliege; Superhelden-Unterhose): am Hals- bzw. Hüftknochen, in Ruhelage
  // ausgerichtet wie das Rücken-Teil – ohne Schwingen.
  const anKnochen = (re, teil) => {
    if (!teil) return; let kn = null; group.traverse((o) => { if (o.isBone && re.test(o.name)) kn = o; }); if (!kn) return;
    huelle.updateMatrixWorld(true);
    const wq = new THREE.Quaternion(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), gs = new THREE.Vector3();
    huelle.getWorldQuaternion(wq); kn.getWorldQuaternion(bq); kn.getWorldScale(bs); huelle.getWorldScale(gs);
    const halter = new THREE.Group(); halter.quaternion.copy(bq.invert().multiply(wq)); halter.scale.setScalar(gs.x / (bs.x || 1));
    halter.add(teil); kn.add(halter);
  };
  if (hals) anKnochen(/^neck$/i, baueHals(hals, halsFarbe, mat));
  if (huefte) anKnochen(/^hips$/i, baueHuefte(huefte, huefteFarbe, mat));
  // Teile mit gleicher Ruhelage (gleiche inverseBindMatrices) zu EINEM Netz zusammenfassen (gleiches Material):
  // statt 4–8 nur noch 1–3 Zeichenaufrufe je Figur. Jede Gruppe wird nachgeprüft (Stichproben vorher/nachher).
  try {
    const sicht = teile.filter((t) => t.mesh.visible && t.mesh.isSkinnedMesh && !Object.keys(t.mesh.geometry.morphAttributes || {}).length);
    const gleich = (a, b) => a.elements.every((v, i) => Math.abs(v - b.elements[i]) < 1e-4 * Math.max(1, Math.abs(v)));
    const gruppen = [];
    const satz = (t) => (t.alt ? 'w' : t.sommer ? 's' : '');   // Winter-/Sommer-Kleidung je eigenes Netz (umschaltbar)
    for (const t of sicht) {
      let g = null;
      for (const gr of gruppen) {
        if (satz(gr.leit) !== satz(t)) continue;
        const idx = gr.idx, ib = gr.leit.mesh.skeleton.boneInverses;
        if (t.mesh.skeleton.bones.every((b, k) => idx.has(b) && gleich(ib[idx.get(b)], t.mesh.skeleton.boneInverses[k])) && gleich(gr.leit.mesh.bindMatrix, t.mesh.bindMatrix)) { g = gr; break; }
      }
      if (g) g.teile.push(t); else gruppen.push({ leit: t, idx: new Map(t.mesh.skeleton.bones.map((b, k) => [b, k])), teile: [t] });
    }
    const NAMEN = ['position', 'normal', 'skinIndex', 'skinWeight', 'color', 'aWind', 'aRuhe', 'aGes'];
    const va = new THREE.Vector3(), vb = new THREE.Vector3();
    for (const gr of gruppen) {
      if (gr.teile.length < 2) continue;
      // Gepackt zusammenfassen (Index bleibt): kein toNonIndexed mehr – das kostete beim Laden Sekunden und gab dem Grafikchip
      // drei- bis sechsmal so viele Eckpunkte zum Häuten. Nur wenn ein Teil ungepackt ist, wird wie früher alles entpackt.
      const gepackt = gr.teile.every((t) => t.mesh.geometry.index);
      const geos = gr.teile.map((t) => {
        const q = t.mesh.geometry;
        let g;
        if (gepackt) { g = new THREE.BufferGeometry(); for (const k of NAMEN) if (q.attributes[k]) g.setAttribute(k, q.attributes[k]); g.setIndex(q.index); }
        else { g = q.index ? q.toNonIndexed() : q.clone(); for (const k of Object.keys(g.attributes)) if (!NAMEN.includes(k)) g.deleteAttribute(k); }
        if (!NAMEN.every((k) => g.attributes[k])) throw new Error('attr');
        const karte = t.mesh.skeleton.bones.map((b) => gr.idx.get(b));
        const si = g.attributes.skinIndex, neuIdx = new Uint16Array(si.count * 4);
        for (let i = 0; i < si.count; i++) for (let j = 0; j < 4; j++) neuIdx[i * 4 + j] = karte[si.getComponent(i, j)];
        g.setAttribute('skinIndex', new THREE.BufferAttribute(neuIdx, 4));
        return g;
      });
      const ein = mergeGeometries(geos); if (!gepackt) geos.forEach((g) => g.dispose());   // gepackt: teilen sich die Puffer mit dem Original
      if (!ein) continue;
      const leit = gr.leit.mesh, m = new THREE.SkinnedMesh(ein, mat);
      m.name = 'figur'; m.castShadow = true; m.receiveShadow = false; if (satz(gr.leit)) m.userData.saison = satz(gr.leit);
      leit.parent.add(m); m.position.copy(leit.position); m.quaternion.copy(leit.quaternion); m.scale.copy(leit.scale);
      m.bind(leit.skeleton, leit.bindMatrix.clone());
      huelle.updateMatrixWorld(true);
      let off = 0, offV = 0, fehler = 0;
      for (const t of gr.teile) {
        const ix = t.mesh.geometry.index, nn = ix ? ix.count : t.mesh.geometry.attributes.position.count;
        for (let k = 0; k < nn; k += Math.max(1, Math.floor(nn / 30))) {
          const quelle = ix ? ix.getX(k) : k;
          t.mesh.getVertexPosition(quelle, va).applyMatrix4(t.mesh.matrixWorld);
          m.getVertexPosition(gepackt ? offV + quelle : off + k, vb).applyMatrix4(m.matrixWorld);
          fehler = Math.max(fehler, va.distanceTo(vb));
        }
        off += nn; offV += t.mesh.geometry.attributes.position.count;
      }
      if (fehler > 0.01) { m.parent.remove(m); ein.dispose(); continue; }
      // Sichtprüfung wie bei den Einzelteilen: Kugel um die GANZE Figur. Die Rohform liegt bei manchen Modellen woanders als die gehäutete –
      // mit ihrer eigenen Kugel verschwand in Nahaufnahmen der Kopf.
      if (gr.leit.mesh.boundingSphere) m.boundingSphere = gr.leit.mesh.boundingSphere.clone(); else { ein.computeBoundingSphere(); m.boundingSphere = ein.boundingSphere.clone(); m.boundingSphere.radius *= 1.6; }
      m.frustumCulled = true;
      for (const t of gr.teile) { t.mesh.parent.remove(t.mesh); t.mesh.geometry.dispose(); }
    }
  } catch (e) { /* dann bleiben die Teile einzeln */ }
  const mixer = new THREE.AnimationMixer(group);
  const aktionen = {};
  for (const clip of gltf.animations) aktionen[clip.name] = mixer.clipAction(clip);
  try { for (const clip of zusatzClips()) aktionen[clip.name] = mixer.clipAction(clip); } catch (e) { /* ohne Zusatz-Bewegungen */ }
  let jetzt = null, jetztName = '';
  // Sitzen: das Paket hat keine Sitz-Bewegung – Beine nach jedem Bild (nach der Idle-Bewegung) anwinkeln
  // Der Lader entfernt Punkte aus Knochennamen („UpperLeg.L“ → „UpperLegL“) – darum ohne Punkt nachschlagen
  const knochen = {}; group.traverse((o) => { if (o.isBone) knochen[o.name.replace(/\./g, '')] = o; });
  let sitzt = false;
  const _q = new THREE.Quaternion(), _ax = new THREE.Vector3(1, 0, 0);
  const winkel = (b, a) => { if (!b) return; _q.setFromAxisAngle(_ax, a); b.quaternion.multiply(_q); };
  const BEINE = ['UpperLegL', 'UpperLegR', 'LowerLegL', 'LowerLegR'].map((n) => knochen[n]).filter(Boolean);
  const ruhe = BEINE.map((b) => b.quaternion.clone());
  // Grundhaltung der Füße (sie hängen im Skelett an der Wurzel, nicht am Unterschenkel): Drehung und Lage zum Knie
  const fussRuhe = {}; group.updateMatrixWorld(true);
  for (const s of ['L', 'R']) if (knochen['Foot' + s] && knochen['LowerLeg' + s]) fussRuhe[s] = { q: knochen['Foot' + s].quaternion.clone(), p: knochen['LowerLeg' + s].worldToLocal(knochen['Foot' + s].getWorldPosition(new THREE.Vector3())) };
  // Blick (wie in großen Story-Spielen): Kopf und Nacken drehen sich weich zu einem Ziel – Grenzen wie beim Menschen
  // (seitlich ±65°, hoch/runter −25°…+20°), Nacken 40 %, Kopf 60 %. Ziel hinter dem Rücken: geradeaus schauen.
  const KOPF = knochen.Head, NACKEN = knochen.Neck;
  // Jede Figur ein bisschen anders: eigenes Ruhe-Tempo, eigene Atem-Phase (sonst wippen alle im Gleichtakt)
  const RUHIG = { Idle: 1, Idle_Neutral: 1, Interact: 1 };
  const eigenTempo = 0.9 + Math.random() * 0.2, atemPhase = Math.random() * 6.28, atemHz = 0.2 + Math.random() * 0.08;
  const BRUST = knochen.Chest, brustVor = new THREE.Quaternion(); let atemT = 0, atemAn = false;
  let blickZiel = null, bYaw = 0, bPitch = 0, bAktiv = false;
  // Sprechen: leichtes Kopfnicken im Rhythmus der Sätze (statt Mund – die Modelle haben kein Gesicht zum Bewegen)
  let redetZiel = 0, redetW = 0, redeT = Math.random() * 10, redeAn = false; const kopfRedeVor = new THREE.Quaternion();
  let augenZu = false, blinzelIn = 1 + Math.random() * 4, lidZu = 0, lachZiel = null, lachW = 0.2, schauIn = 1, schauZu = 0, blickX = 0, blickVor = 0; const grund = 0.35 + Math.random() * 0.35;
  let nickT = 0; const NICK = 0.6;   // Zuhören: einmal kurz nicken
  // Gesten zum Gesagten (prozedural, die Modelle haben keine eigenen Clips): Kopf schütteln, neigen (Frage), lachen, senken
  const GESTE = { schuetteln: 0.95, neigen: 1.5, lachen: 1.0, senken: 1.5, zucken: 1.4, erklaeren: 2.2 };   // zucken: Schulterzucken mit offenen Händen
  let gesteArt = null, gesteT = 0; const _ay = new THREE.Vector3(0, 1, 0), _az = new THREE.Vector3(0, 0, 1);
  const kopfVor = new THREE.Quaternion(), nackenVor = new THREE.Quaternion();
  const _hp = new THREE.Vector3(), _fw = new THREE.Vector3(), _rt = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  const _kq = new THREE.Quaternion(), _bw = new THREE.Quaternion(), _pw = new THREE.Quaternion(), _qy = new THREE.Quaternion(), _qp = new THREE.Quaternion();
  const drehe = (b, anteil) => {
    if (!b || !b.parent) return;
    _qy.setFromAxisAngle(_up, bYaw * anteil); _qp.setFromAxisAngle(_rt, -bPitch * anteil);
    b.getWorldQuaternion(_bw); b.parent.getWorldQuaternion(_pw);
    _bw.premultiply(_qp).premultiply(_qy);
    b.quaternion.copy(_pw.invert().multiply(_bw)); b.updateMatrixWorld(true);
  };
  // ---------- Arme und Hände per IK (Handschläge): Ziel für die Hand, Ellbogen-Richtung, Handfläche, Faust/Finger ----------
  // Alles in Weltkoordinaten über Richtungen zwischen den Knochen – unabhängig davon, wie die Achsen im Modell liegen.
  const ARM = {}; for (const s of ['R', 'L']) {
    const k = (n) => knochen[n + s];
    ARM[s] = { O: k('UpperArm'), U: k('LowerArm'), W: k('Wrist'), M: k('Middle1'), I: k('Index1'), P: k('Pinky1'),
      finger: ['Index', 'Middle', 'Ring', 'Pinky'].map((f) => (k(f + 4) ? [2, 3, 4] : [1, 2, 3]).map((n) => k(f + n)).filter(Boolean))   /* mit vier Knochen ist der erste die Mittelhand: die knickt nicht */, daumen: [1, 2, 3].map((n) => k('Thumb' + n)).filter(Boolean) };
  }
  const ARMOK = !!(ARM.R.O && ARM.R.U && ARM.R.W && ARM.R.M && ARM.L.O && ARM.L.U && ARM.L.W && ARM.L.M);
  // Wunsch je Hand: { w: Gewicht 0..1, ziel: Vector3 (Welt), pol: Vector3 (Ellbogen zeigt dorthin), richtung: Vector3 (Hand zeigt dorthin),
  //   flaeche: Vector3 (Handfläche zeigt dorthin), faust: 0..1, zeige: 0..1 (Zeigefinger bleibt gestreckt), daumenHoch: bool }
  const HAND = { R: { w: 0 }, L: { w: 0 } };
  const ikVor = new Map();   // Knochen → Lage vor der IK (vor dem nächsten Mixer-Schritt zurücksetzen)
  const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3(), _v6 = new THREE.Vector3();
  const _qa = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _qi = new THREE.Quaternion();
  const wp = (b, v) => { b.updateWorldMatrix(true, false); return b.getWorldPosition(v); };
  const merk = (b) => { if (b && !ikVor.has(b)) ikVor.set(b, b.quaternion.clone()); };
  // Knochen in Weltrichtung drehen: Weltrotation q (anteilig w) auf den Knochen anwenden
  const weltDreh = (b, q, w) => {
    merk(b); _q1.copy(_qi).slerp(q, w);
    b.getWorldQuaternion(_bw); b.parent.getWorldQuaternion(_pw);
    _bw.premultiply(_q1); b.quaternion.copy(_pw.invert().multiply(_bw)); b.updateMatrixWorld(true);
  };
  const richte = (b, von, zu, w) => { _qa.setFromUnitVectors(_v5.copy(von).normalize(), _v6.copy(zu).normalize()); weltDreh(b, _qa, w); };
  // Handfläche: Normale aus Zeige- und Kleinfinger-Ansatz; Vorzeichen je Seite (rechte/linke Hand gespiegelt)
  const FL_VZ = { R: 1, L: -1 };
  const handBasis = (A, s, dir, nor) => {
    wp(A.W, _v1); wp(A.M, dir).sub(_v1).normalize();
    wp(A.I, _v2); wp(A.P, _v3); _v2.sub(_v3);
    nor.crossVectors(dir, _v2).normalize().multiplyScalar(FL_VZ[s]);
  };
  const _hd = new THREE.Vector3(), _hn = new THREE.Vector3(), _achse = new THREE.Vector3();
  const armAnwenden = (s) => {
    const h = HAND[s], A = ARM[s];
    if (!ARMOK || !h.w || h.w < 0.002 || !h.ziel) return;
    const w = Math.min(1, h.w);
    const pO = wp(A.O, new THREE.Vector3()), pU = wp(A.U, _v1).clone(), pW = wp(A.W, _v2).clone();
    const a = pO.distanceTo(pU), b = pU.distanceTo(pW);
    const zuZiel = _v3.copy(h.ziel).sub(pO); let d = zuZiel.length(); const dir = zuZiel.normalize().clone();
    d = Math.max(0.05, Math.min(d, (a + b) * 0.995));
    const pol = (h.pol ? _v4.copy(h.pol) : _v4.set(0, -1, 0)); pol.addScaledVector(dir, -pol.dot(dir)); if (pol.lengthSq() < 1e-6) pol.set(0, -1, 0); pol.normalize();
    const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sinA = Math.sqrt(1 - cosA * cosA);
    const ell = pO.clone().addScaledVector(dir, a * cosA).addScaledVector(pol, a * sinA);
    richte(A.O, pU.clone().sub(pO), ell.clone().sub(pO), w);
    const pU2 = wp(A.U, new THREE.Vector3()), pW2 = wp(A.W, new THREE.Vector3());
    const ziel = pO.clone().addScaledVector(dir, d);
    richte(A.U, pW2.clone().sub(pU2), ziel.sub(pU2), w);
    // Hand ausrichten: erst die Richtung, dann um diese Achse drehen, bis die Handfläche stimmt
    if (h.richtung) { handBasis(A, s, _hd, _hn); richte(A.W, _hd, h.richtung, w); }
    if (h.flaeche) {
      handBasis(A, s, _hd, _hn);
      const f = _v3.copy(h.flaeche).addScaledVector(_hd, -h.flaeche.dot(_hd)); if (f.lengthSq() > 1e-5) { f.normalize(); const n = _hn.addScaledVector(_hd, -_hn.dot(_hd)).normalize();
        let ang = Math.acos(Math.max(-1, Math.min(1, n.dot(f)))); if (_achse.crossVectors(n, f).dot(_hd) < 0) ang = -ang; _qa.setFromAxisAngle(_hd, ang); weltDreh(A.W, _qa, w); }
    }
    // Finger krümmen (Faust): jedes Glied um die Achse quer zu Finger und Handfläche – zur Handfläche hin
    const faust = (h.faust || 0) * w;
    if (faust > 0.01 || h.zeige) {
      handBasis(A, s, _hd, _hn); const quer = _v4.crossVectors(_hd, _hn).normalize();   // eine feste Achse quer zur Hand: die Glieder rollen sich ein, auch über 90° hinaus
      A.finger.forEach((kette, fi) => {
        const krumm = fi === 0 && h.zeige ? faust * (1 - h.zeige) : faust;
        if (krumm < 0.01) return;
        kette.forEach((g, gi) => {
          _qa.setFromAxisAngle(quer, krumm * [1.3, 1.6, 1.0][gi]); weltDreh(g, _qa, 1);
        });
      });
      if (A.daumen.length && !h.daumenHoch) A.daumen.forEach((g, gi) => { if (gi === 0) return; const nach = g.children.find((c) => c.isBone); if (!nach) return;
        const fd = wp(nach, _v1).sub(wp(g, _v2)).normalize(); _achse.crossVectors(fd, _hn).normalize(); if (_achse.lengthSq() < 1e-6) return; _qa.setFromAxisAngle(_achse, faust * 0.7); weltDreh(g, _qa, 1); });
    }
  };
  // Körper: kleine Neigung nach vorn (zum Partner), in Weltrichtung um die Hüfte
  let lehnW = 0; const HUEFTE = knochen.Hips, BAUCH = knochen.Abdomen, _lehn = new THREE.Vector3();
  const lehnAnwenden = () => {
    const lw = lehnW + poseLehn; if (Math.abs(lw) < 0.002 || !BAUCH) return;
    huelle.getWorldQuaternion(_kq); _lehn.set(1, 0, 0).applyQuaternion(_kq); _qa.setFromAxisAngle(_lehn, lw); weltDreh(BAUCH, _qa, 1);
  };
  // ---------- Sitzen (Auftrag 19.11.: „kein natürliches Sitzen“): Hüfte auf der Sitzfläche, Oberschenkel waagrecht,
  // Unterschenkel senkrecht, Füße auf dem Boden – per Bein-IK, passend zur Höhe des Sitzes (Stuhl ≈ 0,47 m, Kübelrand 0,56 m)
  let sitzH = 0.47, sitzTisch = 0, sitzTun = false;
  const _b1 = new THREE.Vector3(), _b2 = new THREE.Vector3(), _b3 = new THREE.Vector3(), _bz = new THREE.Vector3(), _bp = new THREE.Vector3(), _bg = new THREE.Vector3();
  const fussVor = { L: null, R: null };
  const beinIK = (s, boden) => {
    const O = knochen['UpperLeg' + s], U = knochen['LowerLeg' + s], F = knochen['Foot' + s]; if (!O || !U || !F) return;
    // Der Fuß hängt im Skelett an der Wurzel, nicht am Unterschenkel: Lage zum Knie merken und am Ende selbst hinstellen
    const { q: fussQ, p: zumKnie } = fussRuhe[s];
    wp(O, _b1); wp(U, _b2); U.updateWorldMatrix(true, false); U.localToWorld(_b3.copy(zumKnie));
    const a = _b1.distanceTo(_b2), b = _b2.distanceTo(_b3);
    huelle.getWorldQuaternion(_kq); _fw.set(0, 0, 1).applyQuaternion(_kq);
    // Fuß: eine Oberschenkellänge vor der Hüfte, auf dem Boden (Knöchel ≈ 8 cm hoch)
    _bz.copy(_b1).addScaledVector(_fw, a * 0.95); _bz.y = boden + 0.08 * (a / 0.42);
    const dir = _bp.copy(_bz).sub(_b1); let d = dir.length(); dir.normalize(); d = Math.max(0.05, Math.min(d, (a + b) * 0.995));
    const pol = _bg.copy(_fw).addScaledVector(_up, 0.6); pol.addScaledVector(dir, -pol.dot(dir)).normalize();
    const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sinA = Math.sqrt(1 - cosA * cosA);
    const knie = _b1.clone().addScaledVector(dir, a * cosA).addScaledVector(pol, a * sinA);
    richte(O, _b2.clone().sub(_b1), knie.clone().sub(_b1), 1);
    const ziel = _b1.clone().addScaledVector(dir, d);
    wp(U, _b2); U.updateWorldMatrix(true, false); U.localToWorld(_b3.copy(zumKnie));
    richte(U, _b3.clone().sub(_b2), ziel.clone().sub(_b2), 1);
    if (!fussVor[s]) fussVor[s] = { p: F.position.clone(), q: F.quaternion.clone() };
    F.parent.updateWorldMatrix(true, false); F.position.copy(F.parent.worldToLocal(ziel)); F.quaternion.copy(fussQ); F.updateMatrixWorld(true);
  };
  const sitzPose = () => {
    if (!knochen.UpperLegL) { group.position.y = SITZ.tief; return; }
    // erst gerade hinstellen, Hüfthöhe messen, dann so weit absenken, dass die Hüfte auf dem Sitz liegt
    group.position.y = 0; group.position.z = 0; huelle.updateMatrixWorld(true);
    huelle.getWorldPosition(_bg); const boden = _bg.y;
    const hy = (wp(knochen.UpperLegL, _b1).y + wp(knochen.UpperLegR, _b2).y) / 2 - boden;
    const sk = huelle.scale.y || 1;
    group.position.y = (sitzH + 0.07 - hy) / sk; group.position.z = 0.07 / sk;   // Gesäß hinter dem Hüftgelenk: etwas nach vorn
    huelle.updateMatrixWorld(true);
    beinIK('L', boden); beinIK('R', boden);
  };
  // ---------- Fahrhaltung auf dem Brett: seitlich stehen, Knie gebeugt, Füße auf dem Deck, Arme im Gleichgewicht, Oberkörper in Fahrtrichtung ----------
  // FAHR = { hocke 0..1, luft bool, lenk −1..1, grab bool, breit: halber Fußabstand (m), deck: Höhe des Bretts, vorn: 1 = links vorn (Körper-X = Fahrtrichtung), −1 = rechts vorn, schub: true = mit dem hinteren Fuß anschieben }
  let FAHR = null, fahrVorn = 1, fahrW = 0, fahrH = 0, fahrLuft = 0, fahrLenk = 0, fahrDeck = 0, fahrArt = 'brett', fahrT = Math.random() * 9, fahrFuss = null, schubW = 0, schubT = 0;
  const _fx = new THREE.Vector3(), _fz = new THREE.Vector3(), _fu = new THREE.Vector3(), _fp = new THREE.Vector3(), _fy = new THREE.Quaternion(), _fq = new THREE.Quaternion();
  const fahrBein = (s, breit, w) => {
    const O = knochen['UpperLeg' + s], U = knochen['LowerLeg' + s], F = knochen['Foot' + s]; if (!O || !U || !F) return;
    const { q: fussQ, p: zumKnie } = fussRuhe[s], vz = s === 'L' ? 1 : -1, vn = fahrVorn;
    wp(O, _b1); wp(U, _b2); U.updateWorldMatrix(true, false); U.localToWorld(_b3.copy(zumKnie));
    const a = _b1.distanceTo(_b2), b = _b2.distanceTo(_b3), hoch = fahrFuss, hinten = vz !== vn, dreh = schubW * 0.9 * vn;
    _bz.copy(_fp).addScaledVector(_fx, vz * breit).addScaledVector(_fz, -0.035).addScaledVector(_fu, hoch);
    if (schubW > 0.01) {   // anschieben: vorderer Fuß Richtung Mitte, hinterer Fuß stößt sich neben dem Brett ab und schwingt wieder vor
      if (!hinten) _bz.addScaledVector(_fx, -vz * breit * 0.35 * schubW);
      else { const p = schubT, stoss = p < 0.5, u = stoss ? p * 2 : (p - 0.5) * 2, c = u * u * (3 - 2 * u); _bz.addScaledVector(_fx, vn * (stoss ? 0.42 - 0.72 * c : -0.3 + 0.72 * c) * schubW).addScaledVector(_fz, 0.2 * schubW).addScaledVector(_fu, (-fahrDeck + (stoss ? 0 : Math.sin(Math.PI * u) * 0.13)) * schubW); }
    }
    const dir = _bp.copy(_bz).sub(_b1); let d = dir.length(); dir.normalize(); d = Math.max(0.05, Math.min(d, (a + b) * 0.998));
    const pol = _bg.copy(_fz).addScaledVector(_fx, vz * 0.45 * (1 - schubW) + vn * schubW * 0.9); pol.addScaledVector(dir, -pol.dot(dir)).normalize();
    const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sinA = Math.sqrt(1 - cosA * cosA);
    const knie = _b1.clone().addScaledVector(dir, a * cosA).addScaledVector(pol, a * sinA), ziel = _b1.clone().addScaledVector(dir, d);
    richte(O, _b2.clone().sub(_b1), knie.clone().sub(_b1), w);
    wp(U, _b2); U.updateWorldMatrix(true, false); U.localToWorld(_b3.copy(zumKnie));
    richte(U, _b3.clone().sub(_b2), ziel.sub(_b2), w); U.localToWorld(_b3.copy(zumKnie));
    if (!fussVor[s]) fussVor[s] = { p: F.position.clone(), q: F.quaternion.clone() };
    F.parent.updateWorldMatrix(true, false); F.position.copy(F.parent.worldToLocal(_b3));
    F.parent.getWorldQuaternion(_pw); _fy.setFromAxisAngle(_fu, (vz === vn ? 0.35 * vn : -0.12 * vn) + dreh); _fq.copy(_pw).invert().multiply(_fy).multiply(_pw).multiply(fussQ);   // vorderer Fuß leicht in Fahrtrichtung
    F.quaternion.slerp(_fq, w); F.updateMatrixWorld(true);
  };
  // Vorwärts fahren (Blick in Fahrtrichtung): art 'trotti' = Füße hintereinander auf dem Trittbrett, Hände am Lenker (griffe: zwei Object3D) · 'eis' = Schlittschuhschritt (kraft 0..1)
  const beinZu = (s, vor, seit, hoch, dreh, w, welt = null) => {
    const O = knochen['UpperLeg' + s], U = knochen['LowerLeg' + s], F = knochen['Foot' + s]; if (!O || !U || !F) return;
    const { q: fussQ, p: zumKnie } = fussRuhe[s];
    wp(O, _b1); wp(U, _b2); U.updateWorldMatrix(true, false); U.localToWorld(_b3.copy(zumKnie));
    const a = _b1.distanceTo(_b2), b = _b2.distanceTo(_b3);
    _bz.copy(_fp).addScaledVector(_fz, vor).addScaledVector(_fx, seit).addScaledVector(_fu, hoch + fahrFuss);
    if (welt) _bz.copy(welt).addScaledVector(_fz, vor).addScaledVector(_fu, hoch + fahrFuss);   // fester Punkt in der Welt (Pedal)
    const dir = _bp.copy(_bz).sub(_b1); let d = dir.length(); dir.normalize(); d = Math.max(0.05, Math.min(d, (a + b) * 0.998));
    const pol = _bg.copy(_fz); pol.addScaledVector(dir, -pol.dot(dir)).normalize();
    const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sinA = Math.sqrt(1 - cosA * cosA);
    const knie = _b1.clone().addScaledVector(dir, a * cosA).addScaledVector(pol, a * sinA), ziel = _b1.clone().addScaledVector(dir, d);
    richte(O, _b2.clone().sub(_b1), knie.sub(_b1), w); wp(U, _b2); U.updateWorldMatrix(true, false); U.localToWorld(_b3.copy(zumKnie));
    richte(U, _b3.clone().sub(_b2), ziel.sub(_b2), w); U.localToWorld(_b3.copy(zumKnie));
    if (!fussVor[s]) fussVor[s] = { p: F.position.clone(), q: F.quaternion.clone() };
    F.parent.updateWorldMatrix(true, false); F.position.copy(F.parent.worldToLocal(_b3));
    F.parent.getWorldQuaternion(_pw); _fy.setFromAxisAngle(_fu, dreh); _fq.copy(_pw).invert().multiply(_fy).multiply(_pw).multiply(fussQ); F.quaternion.slerp(_fq, w); F.updateMatrixWorld(true);
  };
  // art 'rad' = im Sattel: sitz, pedale [links, rechts], griffe [links, rechts] als Object3D; neig = Vorlage des Oberkörpers
  const w0 = () => fahrW;
  const radPose = (Z, w) => {
    if (!Z || !knochen.UpperLegL) return; const sk = huelle.scale.y || 1; group.position.set(0, 0, 0); huelle.updateWorldMatrix(true, false); huelle.updateMatrixWorld(true); huelle.getWorldQuaternion(_kq);
    _fz.set(0, 0, 1).applyQuaternion(_kq); _fx.set(1, 0, 0).applyQuaternion(_kq); _fu.set(0, 1, 0).applyQuaternion(_kq); huelle.getWorldPosition(_fp);
    if (fahrFuss === null) { let m = 1; for (const s of ['L', 'R']) m = Math.min(m, group.worldToLocal(wp(knochen['Foot' + s], _b1)).y * sk); fahrFuss = Math.max(0.01, Math.min(0.14, m)); }
    Z.sitz.updateWorldMatrix(true, false); Z.sitz.getWorldPosition(_o2); wp(knochen.UpperLegL, _b1).add(wp(knochen.UpperLegR, _b2)).multiplyScalar(0.5); _o2.sub(_b1).applyQuaternion(_pw.copy(_kq).invert()).multiplyScalar(w / sk); group.position.copy(_o2); huelle.updateMatrixWorld(true);
    ['L', 'R'].forEach((s, i) => { Z.pedale[i].updateWorldMatrix(true, false); beinZu(s, -0.05, 0, 0, i ? -0.06 : 0.06, w, Z.pedale[i].getWorldPosition(_o1)); });
    if (BAUCH) { _qa.setFromAxisAngle(_fx, (Z.neig || 0.6) * w); weltDreh(BAUCH, _qa, 1); }
    if (!ARMOK) return;
    ['L', 'R'].forEach((s, i) => { const H = HAND[s], vz = i ? -1 : 1; if (H.w && !H.fahr) return; H.ziel = H.ziel || new THREE.Vector3(); H.richtung = H.richtung || new THREE.Vector3(); H.flaeche = H.flaeche || new THREE.Vector3(); H.pol = H.pol || new THREE.Vector3(); Z.griffe[i].updateWorldMatrix(true, false); Z.griffe[i].getWorldPosition(H.ziel).addScaledVector(_fz, -0.095).addScaledVector(_fu, 0.045);
      H.richtung.copy(_fz).addScaledVector(_fu, -0.25).normalize(); H.flaeche.copy(_fu).multiplyScalar(-1); H.pol.copy(_fu).multiplyScalar(-1).addScaledVector(_fx, vz * 0.6).addScaledVector(_fz, -0.3); H.faust = 1; H.zeige = 0; H.daumenHoch = false; H.w = w; H.fahr = true; });
  };
  const vorPose = (dt) => {
    const Z = FAHR, k = Math.min(1, dt * 8), trotti = fahrArt === 'trotti'; fahrW += ((Z ? 1 : 0) - fahrW) * k; if (!Z && fahrW < 0.02) { fahrEnde(); return; }
    if (fahrArt === 'rad') { radPose(Z, w0(k)); return; }
    if (fahrArt === 'heben') { if (Z) fahrW = 1; hebPose(Z, fahrW); return; }
    if (Z) { fahrH += ((Z.hocke || 0) - fahrH) * k; fahrLenk += ((Z.lenk || 0) - fahrLenk) * k; fahrDeck = Z.deck || 0; schubW += (((trotti ? Z.schub : (Z.kraft || 0) > 0.05) ? 1 : 0) - schubW) * Math.min(1, dt * 5); }
    const w = fahrW, sk = huelle.scale.y || 1; schubT = (schubT + dt * (trotti ? 1.2 : 0.75)) % 1;
    const wieg = trotti ? 0 : Math.cos(schubT * Math.PI * 2) * 0.05 * schubW;
    const basis = (bodenAn ? group.position.y : 0) + fahrDeck / sk; group.position.y = basis - ((trotti ? 0.035 + schubW * 0.05 : 0.075 + schubW * 0.05) + fahrH * 0.25) * w / sk;
    huelle.updateWorldMatrix(true, false); huelle.updateMatrixWorld(true); group.getWorldQuaternion(_kq);
    _fz.set(0, 0, 1).applyQuaternion(_kq); _fx.set(1, 0, 0).applyQuaternion(_kq); _fu.set(0, 1, 0).applyQuaternion(_kq);
    huelle.getWorldPosition(_fp).addScaledVector(_fu, basis * sk);
    if (fahrFuss === null) { let m = 1; for (const s of ['L', 'R']) m = Math.min(m, group.worldToLocal(wp(knochen['Foot' + s], _b1)).y * sk); fahrFuss = Math.max(0.01, Math.min(0.14, m)); }
    if (trotti) {
      beinZu('L', 0.13, 0.015, 0, 0.12, w);
      const p = schubT, st = p < 0.5, u = st ? p * 2 : p * 2 - 1, c = u * u * (3 - 2 * u), q = schubW;   // rechter Fuß: hinten auf dem Brett oder neben dem Brett abstoßen
      beinZu('R', -0.13 * (1 - q) + (st ? 0.3 - 0.62 * c : -0.32 + 0.62 * c) * q, -0.015 - 0.15 * q, (-fahrDeck + (st ? 0 : Math.sin(Math.PI * u) * 0.13)) * q, -0.2 * (1 - q), w);
      if (BAUCH) { _qa.setFromAxisAngle(_fx, (0.13 + schubW * 0.12 + fahrH * 0.3) * w); weltDreh(BAUCH, _qa, 1); }
    } else {
      for (const [s, vz] of [['L', 1], ['R', -1]]) {   // ein Bein gleitet, das andere drückt schräg nach hinten außen ab und kommt angehoben zurück
        const p = (schubT + (vz > 0 ? 0 : 0.5)) % 1, raus = p < 0.5 ? 0 : Math.sin(Math.PI * (p - 0.5) * 2) * schubW, heb = p > 0.72 ? Math.sin(Math.PI * (p - 0.72) / 0.28) * 0.09 * schubW : 0;
        beinZu(s, 0.05 - raus * 0.34, vz * (0.085 + raus * 0.24) + wieg * 0.4, heb, vz * (0.1 + raus * 0.55), w);
      }
      if (BAUCH) { _qa.setFromAxisAngle(_fx, (0.12 + schubW * 0.26 + fahrH * 0.4) * w); weltDreh(BAUCH, _qa, 1); }
    }
    if (!ARMOK) return;
    for (const [s, vz] of [['L', 1], ['R', -1]]) {
      const H = HAND[s]; if (H.w && !H.fahr) continue; wp(ARM[s].O, _o1); H.ziel = H.ziel || new THREE.Vector3(); H.richtung = H.richtung || new THREE.Vector3(); H.flaeche = H.flaeche || new THREE.Vector3(); H.pol = H.pol || new THREE.Vector3();
      const G = trotti && Z && Z.griffe && Z.griffe[vz > 0 ? 0 : 1];
      if (G) { G.updateWorldMatrix(true, false); G.getWorldPosition(H.ziel).addScaledVector(_fz, -0.095).addScaledVector(_fu, 0.045); H.richtung.copy(_fz).addScaledVector(_fu, -0.25).normalize(); H.faust = 1; }
      else { const sw = trotti ? 0 : Math.cos((schubT + (vz > 0 ? 0.25 : 0.75)) * Math.PI * 2) * schubW; H.ziel.copy(_o1).addScaledVector(_fx, vz * (0.2 + 0.1 * (1 - schubW))).addScaledVector(_fz, 0.1 + sw * 0.24).addScaledVector(_fu, -0.44 + Math.abs(sw) * 0.08); const eng = (Z && Z.eng) || 0; if (eng > 0.01) H.ziel.lerp(_bz.copy(_o1).addScaledVector(_fx, -vz * 0.13).addScaledVector(_fz, 0.12).addScaledVector(_fu, 0.5), eng); H.richtung.copy(H.ziel).sub(_o1).addScaledVector(_fz, 0.2 * (1 - eng)).normalize(); H.faust = 0.35 * (1 - eng); }
      H.flaeche.copy(_fu).multiplyScalar(-1); H.pol.copy(_fu).multiplyScalar(-1).addScaledVector(_fx, vz * 0.5).addScaledVector(_fz, -0.4); H.zeige = 0; H.daumenHoch = false; H.w = w; H.fahr = true;
    }
  };
  // art 'heben' = in die Knie gehen und sich vorbeugen: tief/zurueck = Weg der Hüfte (m), neig = Vorlage, dreh = Verdrehen im Rücken (Bogenmaß). Hände führt der Aufrufer.
  const hebPose = (Z, w) => {
    if (!Z) return; const sk = huelle.scale.y || 1, basis = bodenAn ? group.position.y : 0; group.position.set(0, basis - (0.03 + Z.tief) * w / sk, -Z.zurueck * w / sk); huelle.updateWorldMatrix(true, false); huelle.updateMatrixWorld(true); huelle.getWorldQuaternion(_kq);
    _fz.set(0, 0, 1).applyQuaternion(_kq); _fx.set(1, 0, 0).applyQuaternion(_kq); _fu.set(0, 1, 0).applyQuaternion(_kq); huelle.getWorldPosition(_fp).addScaledVector(_fu, basis * sk);
    if (fahrFuss === null) { let m = 1; for (const s of ['L', 'R']) m = Math.min(m, group.worldToLocal(wp(knochen['Foot' + s], _b1)).y * sk); fahrFuss = Math.max(0.01, Math.min(0.14, m)); }
    if (HUEFTE && HUEFTE !== BAUCH) { _qa.setFromAxisAngle(_fx, Z.neig * 0.45 * w); weltDreh(HUEFTE, _qa, 1); }
    if (BAUCH) { _qa.setFromAxisAngle(_fx, Z.neig * 0.55 * w); weltDreh(BAUCH, _qa, 1); if (Z.dreh) { _qa.setFromAxisAngle(_fu, Z.dreh * w); weltDreh(BAUCH, _qa, 1); } }
    if (KOPF && Z.neig > 0.2) { _qa.setFromAxisAngle(_fx, -Z.neig * 0.4 * w); weltDreh(KOPF, _qa, 1); }
    beinZu('L', 0.07, 0.15, 0, 0.25, w); beinZu('R', -0.07, -0.15, 0, -0.25, w);
  };
  const fahrPose = (dt) => {
    if (FAHR) fahrArt = FAHR.art || 'brett'; if (fahrArt !== 'brett') { vorPose(dt); return; }
    const Z = FAHR, k = Math.min(1, dt * 8); fahrW += ((Z ? 1 : 0) - fahrW) * k; if (Z) fahrVorn = Z.vorn || 1; if (!Z && fahrW < 0.02) { fahrEnde(); return; }
    if (Z) { fahrH += (Math.max(0, Math.min(1, Z.hocke || 0)) - fahrH) * Math.min(1, dt * 10); fahrLuft += ((Z.luft ? 1 : 0) - fahrLuft) * k; fahrLenk += ((Z.lenk || 0) - fahrLenk) * k; }
    const w = fahrW, h = fahrH, breit = (Z && Z.breit) || 0.24, sk = huelle.scale.y || 1; fahrT += dt;
    const basis = (bodenAn ? group.position.y : 0) + ((Z && Z.deck) || 0) / sk; group.position.y = basis - (0.11 + h * 0.27) * w / sk; group.position.z = -(0.05 + h * 0.13) * w / sk;
    huelle.updateWorldMatrix(true, false); huelle.updateMatrixWorld(true); huelle.getWorldQuaternion(_kq);
    _fz.set(0, 0, 1).applyQuaternion(_kq); _fx.set(1, 0, 0).applyQuaternion(_kq); _fu.set(0, 1, 0).applyQuaternion(_kq); huelle.getWorldPosition(_fp).addScaledVector(_fu, basis * sk);
    if (fahrFuss === null) { let m = 1; for (const s of ['L', 'R']) m = Math.min(m, group.worldToLocal(wp(knochen['Foot' + s], _b1)).y * sk); fahrFuss = Math.max(0.01, Math.min(0.14, m)); }   // Knöchelhöhe dieser Figur im Stand
    schubW += ((Z && Z.schub ? 1 : 0) - schubW) * Math.min(1, dt * 7); schubT = schubW > 0.02 ? (schubT + dt * 1.25) % 1 : 0; fahrDeck = (Z && Z.deck) || 0;
    fahrBein('L', breit, w); fahrBein('R', breit, w);
    if (BAUCH) {
      _qa.setFromAxisAngle(_fx, (0.2 + h * 0.55 + fahrLenk * 0.12 + schubW * 0.12) * w); weltDreh(BAUCH, _qa, 1);
      _qa.setFromAxisAngle(_fu, (0.5 + schubW * 0.45 + Math.sin(fahrT * 1.7) * 0.05) * w * fahrVorn); weltDreh(BAUCH, _qa, 1);
    }
    if (!ARMOK) return;
    const wipp = Math.sin(fahrT * 2.3) * 0.03, auf = fahrLuft * 0.26 - h * 0.12;
    for (const s of ['L', 'R']) {
      const H = HAND[s], vz = s === 'L' ? 1 : -1; if (Z && Z.frei) { if (H.fahr) { H.w = 0; H.fahr = false; } continue; } if (s === 'R' && Z && Z.grab) { H.fahr = false; continue; } if (H.w && !H.fahr) continue;
      wp(ARM[s].O, _o1);
      H.ziel = (H.ziel || new THREE.Vector3()).copy(_o1).addScaledVector(_fx, vz * (0.36 - h * 0.12)).addScaledVector(_fz, 0.16 + h * 0.12).addScaledVector(_fu, -0.24 + auf + vz * (wipp + fahrLenk * 0.1));
      H.richtung = (H.richtung || new THREE.Vector3()).copy(H.ziel).sub(_o1).addScaledVector(_fu, 0.12).normalize();
      H.flaeche = (H.flaeche || new THREE.Vector3()).copy(_fu).multiplyScalar(-1); H.pol = (H.pol || new THREE.Vector3()).copy(_fu).multiplyScalar(-1).addScaledVector(_fz, -0.5);
      H.faust = 0.25; H.zeige = 0; H.daumenHoch = false; H.w = w; H.fahr = true;
    }
  };
  const fahrEnde = () => { FAHR = null; fahrW = fahrH = fahrLuft = fahrLenk = schubW = 0; for (const s of ['L', 'R']) if (HAND[s].fahr) { HAND[s].w = 0; HAND[s].fahr = false; } if (!sitzt) { group.position.set(0, 0, 0); } };
  let sitzHand = false; const _o1 = new THREE.Vector3(), _o2 = new THREE.Vector3();
  // Schulterzucken: beide Hände seitlich auf Hüfthöhe, Handflächen nach oben, Ellbogen hängen (Gewicht w = Hülle der Geste)
  let zuckW = 0; const _zr = new THREE.Vector3(), _zk = new THREE.Vector3();
  // Erklären: rechte Hand offen vor dem Bauch, wippt leicht im Sprechtakt
  let erklW = 0, erklT = 0;
  const erklHand = () => {
    huelle.getWorldQuaternion(_kq); _fw.set(0, 0, 1).applyQuaternion(_kq);
    wp(NACKEN || KOPF, _zk);
    const H = HAND.R, A = ARM.R; if (H.w && !H.erkl) return;
    wp(A.O, _o1); _zr.copy(_o1).sub(_zk).setY(0).normalize();
    H.ziel = (H.ziel || new THREE.Vector3()).copy(_o1).addScaledVector(_fw, 0.34).addScaledVector(_zr, 0.06); H.ziel.y -= 0.3 - Math.sin(erklT * 5.5) * 0.04;
    H.richtung = (H.richtung || new THREE.Vector3()).copy(_fw).addScaledVector(_zr, -0.3).normalize();
    H.flaeche = (H.flaeche || new THREE.Vector3()).set(0, 1, 0).addScaledVector(_zr, -0.5).normalize(); H.pol = (H.pol || new THREE.Vector3()).copy(_zr).multiplyScalar(0.5).setY(-1);
    H.faust = 0.1; H.zeige = 0; H.daumenHoch = false; H.w = erklW; H.erkl = true;
  };
  // ---------- Emotes (Emote-Rad, Auftrag 20.11. „wie bei Fortnite“): prozedurale Posen über die Hand-IK ----------
  // Rahmen aus den Schultern: r = zur rechten Schulter, f = vorn, c = Schultermitte, k = Kopf. Gewicht blendet weich ein/aus.
  let schlafZiel = 0, schlafW = 0, schlafAn = false; const kopfSchlafVor = new THREE.Quaternion();
  const POSEN = { daumen: 2.2, klatschen: 2.6, herz: 2.8, sieger: 2.4, facepalm: 2.4, verbeugen: 2.4, roboter: 4.2, gitarre: 3.4, denken: 3, winken2: 2.6, handy: 4, verschraenkt: 6, finger: 6, faeuste: 6, abwehr: 2.6, zeigen: 2.4, bauch: 6, offen: 3, klein: 6, schubsen: 0.9, ohren: 5, melden: 6 };
  // Handy in beiden Händen (Haltung „handy“): kleines Gerät mit leuchtendem Bildschirm, nur während der Pose sichtbar
  let handyTeil = null; const _hl = new THREE.Vector3(), _hm1 = new THREE.Vector3(), _hm2 = new THREE.Vector3(); const HANDY_KOPF = (typeof window !== 'undefined' && window.__handyKopf) || 0.38;
  const handyZeigen = (an, wo, blick) => {
    if (an && !handyTeil) {
      handyTeil = new THREE.Group(); handyTeil.name = 'handy';
      const koerper = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.145, 0.01), new THREE.MeshLambertMaterial({ color: '#1d2230' }));
      const schirm = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.128), new THREE.MeshBasicMaterial({ color: '#a9d4ff' })); schirm.position.z = 0.0056;
      const glanz = new THREE.Sprite(handyGlanzMat()); glanz.name = 'handyGlanz'; glanz.scale.set(0.36, 0.36, 1); glanz.position.z = 0.02; glanz.visible = false; glanz.renderOrder = 15;   // nur im Foto: Bildschirmlicht, damit man Handys erkennt
      handyTeil.add(koerper, schirm, glanz);
      group.add(handyTeil); group.updateWorldMatrix(true, false); const sk = new THREE.Vector3(); group.getWorldScale(sk); handyTeil.scale.setScalar(1 / (sk.x || 1));   // im Modell: wird mit der Figur ausgeblendet
    }
    if (!handyTeil) return;
    handyTeil.visible = !!an;
    if (an && wo) { handyTeil.position.copy(group.worldToLocal(_hl.copy(wo))); if (blick) { handyTeil.updateWorldMatrix(true, false); handyTeil.lookAt(blick); handyTeil.rotateZ(Math.PI / 2); } }   // quer, Bildschirm zum Gesicht
  };
  let poseArt = null, poseT = 0, poseD = 1, poseLehn = 0;
  const _pr = new THREE.Vector3(), _pc = new THREE.Vector3(), _pk = new THREE.Vector3(), _pz = new THREE.Vector3(), _pd = new THREE.Vector3(), _pf = new THREE.Vector3(), _pp = new THREE.Vector3(), _pq = new THREE.Quaternion();
  const setzeHand = (s, w, ziel, richtung, flaeche, pol, faust, extra) => {
    const H = HAND[s]; if (H.w && !H.pose) return;   // Handschlag o. Ä. hat Vorrang
    H.ziel = (H.ziel || new THREE.Vector3()).copy(ziel); H.richtung = (H.richtung || new THREE.Vector3()).copy(richtung).normalize();
    H.flaeche = (H.flaeche || new THREE.Vector3()).copy(flaeche).normalize(); H.pol = (H.pol || new THREE.Vector3()).copy(pol);
    H.faust = faust; H.zeige = (extra && extra.zeige) || 0; H.daumenHoch = !!(extra && extra.daumenHoch); H.w = w; H.pose = true;
  };
  const poseEnde = () => { for (const s of ['R', 'L']) if (HAND[s].pose) { HAND[s].w = 0; HAND[s].pose = false; } poseLehn = 0; poseArt = null; poseT = 0; if (handyTeil) handyTeil.visible = false; };
  const poseHaende = () => {
    const D = poseD, p = 1 - poseT / D, t = D - poseT, w = Math.min(1, t / 0.25, poseT / 0.3);
    huelle.getWorldQuaternion(_kq); _fw.set(0, 0, 1).applyQuaternion(_kq);
    const oR = wp(ARM.R.O, _o1), oL = wp(ARM.L.O, _o2);
    const r = _pr.copy(oR).sub(oL).setY(0).normalize(), f = _fw, u = _up;
    _pc.copy(oR).add(oL).multiplyScalar(0.5); wp(KOPF || NACKEN, _pk);
    const P = (out, basis, a, b, c) => out.copy(basis).addScaledVector(r, a).addScaledVector(u, b).addScaledVector(f, c);
    const R = (out, a, b, c) => out.set(0, 0, 0).addScaledVector(r, a).addScaledVector(u, b).addScaledVector(f, c);
    const kopfDreh = (achse, ang) => { if (KOPF) { _pq.setFromAxisAngle(achse, ang * w); weltDreh(KOPF, _pq, 1); } };
    const beide = (fn) => { for (const [s, sg] of [['R', 1], ['L', -1]]) fn(s, sg, s === 'R' ? oR : oL); };
    poseLehn = 0;
    switch (poseArt) {
      case 'daumen':   // Faust vor der Brust, Daumen nach oben
        setzeHand('R', w, P(_pz, _pc, 0.13, -0.1 + Math.min(1, t * 4) * 0.05, 0.4), R(_pd, -0.2, 0.1, 1), R(_pf, -1, 0, 0), R(_pp, 0.6, -1, -0.3), 1, { daumenHoch: true }); break;
      case 'klatschen': {   // Handflächen gegeneinander, schneller Takt
        const g = 0.025 + Math.abs(Math.sin(t * 7.5)) * 0.12;
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * g, -0.13, 0.32), R(_pd, 0, 0.9, 0.6), R(_pf, -sg, 0, 0), R(_pp, sg * 0.7, -1, 0), 0)); break; }
      case 'herz':   // Hände formen vor der Brust ein Herz
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.035, -0.08, 0.3), R(_pd, -sg * 0.6, 0.8, 0.15), R(_pf, 0, 0, -1), R(_pp, sg * 0.9, -0.6, 0), 0.45)); break;
      case 'sieger':   // Fäuste nach oben, kleines Federn
        beide((s, sg, o) => setzeHand(s, w, P(_pz, o, sg * 0.24, 0.5 + Math.abs(Math.sin(t * 5)) * 0.04, 0.04), R(_pd, sg * 0.35, 1, 0), f, R(_pp, sg, 0, -0.3), 1)); break;
      case 'facepalm':   // Hand vor die Stirn, Kopf sinkt
        setzeHand('R', w, P(_pz, _pk, 0.02, 0.0, 0.12), R(_pd, -0.25, 1, 0.1), R(_pf, 0, 0, -1), R(_pp, 1, -0.6, 0.2), 0.1); break;
      case 'verbeugen':   // nach vorn neigen, rechte Hand vor dem Bauch, linke auf dem Rücken
        poseLehn = 0.62 * (D > 10 ? Math.min(1, t / 0.8) : Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.1)), 0.7));
        setzeHand('R', w, P(_pz, _pc, 0, -0.42, 0.2), R(_pd, -1, 0, 0.15), R(_pf, 0, 0, -1), R(_pp, 1, -0.5, 0), 0.2);
        setzeHand('L', w, P(_pz, _pc, 0, -0.5, -0.2), R(_pd, 1, 0, -0.15), R(_pf, 0, 0, 1), R(_pp, -1, -0.5, 0), 0.2); break;
      case 'roboter': {   // eckig: Unterarme im Wechsel hoch und runter, Kopf ruckt
        const k = Math.floor(t * 2.6) % 4;
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.2, -0.25 + ((k % 2 === 0) === (sg > 0) ? 0.22 : 0), 0.27), f, R(_pf, 0, -1, 0), R(_pp, sg * 0.6, -1, -0.6), 0));
        kopfDreh(u, [0.35, 0, -0.35, 0][k]); break; }
      case 'gitarre':   // Luftgitarre: links greift, rechts schlägt, Kopf nickt
        poseLehn = 0.08;
        setzeHand('L', w, P(_pz, _pc, -0.44, -0.14, 0.3), R(_pd, -0.25, 0.25, 1), R(_pf, 1, 0, -0.3), R(_pp, -1, -0.6, -0.2), 0.55);
        setzeHand('R', w, P(_pz, _pc, 0.05, -0.48 + Math.sin(t * 16) * 0.07, 0.24), R(_pd, -1, -0.4, 0.2), R(_pf, 0, 0, -1), R(_pp, 1, -0.4, 0), 0.7);
        kopfDreh(r, Math.sin(t * 8) * 0.14); break;
      case 'denken':   // Hand am Kinn, anderer Arm stützt
        setzeHand('R', w, P(_pz, _pk, 0.035, -0.185, 0.125), R(_pd, -0.12, 1, 0.05), R(_pf, 0, 0, -1), R(_pp, 0.5, -1, 0.2), 0.8);
        setzeHand('L', w, P(_pz, _pc, -0.05, -0.31, 0.19), R(_pd, 1, 0.1, 0.05), R(_pf, 0, 1, 0), R(_pp, -0.5, -1, 0), 0.3);
        kopfDreh(f, -0.12); break;
      case 'handy': {   // aufs Handy schauen: beide Hände vor dem Bauch, Kopf gesenkt, der Daumen tippt
        const tipp = Math.sin(t * 9) * 0.006;
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.078, -0.34 + (sg > 0 ? tipp : -tipp), 0.3), R(_pd, -sg * 0.1, 0.55, 1), R(_pf, -sg, 0, 0), R(_pp, sg * 0.8, -1, -0.3), 0.55));
        kopfDreh(r, HANDY_KOPF);
        // Handy zwischen die Hände, Bildschirm zum Gesicht
        P(_hm1, _pc, 0, -0.27, 0.4);   // Mitte zwischen den Hand-Zielen (die Knochen stehen hier noch vor der IK)
        handyZeigen(w > 0.3, _hm1, _pk); break; }
      case 'melden':   // im Unterricht: eine Hand gerade nach oben
        setzeHand('R', w, P(_pz, oR, 0.04, 0.53 + Math.sin(t * 2.2) * 0.012, 0.05), R(_pd, 0.04, 1, 0), f, R(_pp, 1, -0.2, -0.2), 0.05, { zeige: 0.5 }); break;
      case 'winken2':   // beide Arme hoch, winken
        beide((s, sg, o) => setzeHand(s, w, P(_pz, o, sg * (0.18 + Math.sin(t * 7 + (sg > 0 ? 0 : Math.PI)) * 0.1), 0.48, 0.08), R(_pd, sg * 0.3, 1, 0), f, R(_pp, sg, -0.2, -0.3), 0)); break;
      // Körpersprache für die Kompass-Szenen (szene.js): ruhig gehalten, mit kleinen Bewegungen, damit man sie lesen kann
      case 'verschraenkt':   // Arme vor der Brust verschränkt
        setzeHand('R', w, P(_pz, _pc, -0.055, -0.2, 0.2), R(_pd, -0.8, 0.55, -0.25), R(_pf, 0, 0, -1), R(_pp, 0.9, -0.8, 0.1), 0.55);
        setzeHand('L', w, P(_pz, _pc, -0.01, -0.27, 0.225), R(_pd, 0.95, 0.1, -0.3), R(_pf, 0, 0, -1), R(_pp, -0.9, -0.8, 0.1), 0.75); break;
      case 'finger': {   // nervös: Finger kneten vor dem Bauch, Blick nach unten
        const n = Math.sin(t * 5.2) * 0.018; poseLehn = 0.06;
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.03 + n * sg, -0.4 + n * sg, 0.24), R(_pd, -sg * 0.8, 0.1, 0.7), R(_pf, -sg * 0.4, 0, -1), R(_pp, sg, -0.8, -0.2), 0.7));
        kopfDreh(r, 0.24); break; }
      case 'faeuste':   // angespannt: Fäuste neben der Hüfte, Oberkörper leicht vor
        poseLehn = 0.09;
        beide((s, sg, o) => setzeHand(s, w, P(_pz, o, sg * 0.13, -0.55 + Math.sin(t * 13) * 0.004, 0.1), R(_pd, 0, -0.9, 0.45), R(_pf, -sg, 0, 0), R(_pp, sg, 0.2, -0.9), 1));
        kopfDreh(r, 0.06); break;
      case 'abwehr':   // beide Hände offen vor der Brust: Stopp
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.17, -0.04, 0.42), R(_pd, 0, 1, 0.12), R(_pf, 0, 0, 1), R(_pp, sg * 0.8, -1, 0), 0)); break;
      case 'zeigen':   // mit dem Finger auf jemanden zeigen
        poseLehn = 0.05;
        setzeHand('R', w, P(_pz, oR, -0.06, 0.02 + Math.sin(t * 9) * 0.012, 0.58), R(_pd, -0.1, 0.02, 1), R(_pf, -0.3, -1, 0), R(_pp, 0.7, -1, 0), 1, { zeige: 1 }); break;
      case 'bauch':   // Hand auf dem Bauch, leicht gekrümmt
        poseLehn = 0.12;
        setzeHand('R', w, P(_pz, _pc, -0.02, -0.42, 0.17), R(_pd, -1, 0.1, 0), R(_pf, 0, 0, -1), R(_pp, 1, -0.5, 0), 0.15);
        kopfDreh(r, 0.16); break;
      case 'offen':   // offene Hände: einladend, entschuldigend
        beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.26, -0.33 + Math.sin(t * 3) * 0.01, 0.3), R(_pd, sg * 0.35, 0.05, 1), R(_pf, 0, 1, 0), R(_pp, sg * 0.6, -1, -0.2), 0)); break;
      case 'klein':   // macht sich klein: ein Arm hält den anderen, Kopf gesenkt
        poseLehn = 0.1;
        setzeHand('R', w, P(_pz, oL, 0.05, -0.27, 0.12), R(_pd, -1, 0.1, 0.1), R(_pf, 0, 0, -1), R(_pp, 0.8, -1, 0.3), 0.4);
        kopfDreh(r, 0.36); break;
      case 'schubsen':   // kurzer Stoß nach vorn
        { const h = Math.sin(Math.PI * Math.min(1, t / D * 1.15)); poseLehn = 0.16 * h; beide((s, sg) => setzeHand(s, w, P(_pz, _pc, sg * 0.14, -0.08, 0.22 + 0.36 * h), R(_pd, 0, 0.9, 0.4), R(_pf, 0, 0, 1), R(_pp, sg * 0.8, -1, 0), 0)); } break;
      case 'ohren':   // hält sich die Ohren zu
        beide((s, sg) => setzeHand(s, w, P(_pz, _pk, sg * 0.13, 0.0, 0.02), R(_pd, 0, 1, -0.15), R(_pf, -sg, 0, 0), R(_pp, sg, -0.3, 0.2), 0.1)); kopfDreh(r, 0.2); break;
      default: break;
    }
  };
  const zuckHaende = () => {
    huelle.getWorldQuaternion(_kq); _fw.set(0, 0, 1).applyQuaternion(_kq);
    wp(NACKEN || KOPF, _zk);
    for (const s of ['R', 'L']) {
      const H = HAND[s], A = ARM[s]; if (H.w && !H.zuck) continue;   // Handschlag o. Ä. hat Vorrang
      wp(A.O, _o1); _zr.copy(_o1).sub(_zk).setY(0).normalize();   // nach außen (weg vom Hals)
      H.ziel = (H.ziel || new THREE.Vector3()).copy(_o1).addScaledVector(_zr, 0.26).addScaledVector(_fw, 0.24); H.ziel.y -= 0.4;
      H.richtung = (H.richtung || new THREE.Vector3()).copy(_fw).addScaledVector(_zr, 0.6).normalize();
      H.flaeche = (H.flaeche || new THREE.Vector3()).set(0, 1, 0); H.pol = (H.pol || new THREE.Vector3()).copy(_zr).multiplyScalar(0.3).setY(-1);
      H.faust = 0; H.zeige = 0; H.daumenHoch = false; H.w = zuckW; H.zuck = true;
    }
  };
  const sitzHaende = () => {
    huelle.getWorldQuaternion(_kq); _fw.set(0, 0, 1).applyQuaternion(_kq);
    for (const s of ['R', 'L']) {
      const H = HAND[s]; if (H.w && !H.sitz) continue;   // jemand anderes führt die Hand (z. B. Handschlag)
      const O = knochen['UpperLeg' + s], U = knochen['LowerLeg' + s]; if (!O || !U) continue;
      wp(O, _o1); wp(U, _o2);
      H.ziel = (H.ziel || new THREE.Vector3()); if (sitzTisch) { H.ziel.copy(_o1).addScaledVector(_fw, 0.43); H.ziel.y = huelle.getWorldPosition(_o2).y + sitzTisch; } else { H.ziel.copy(_o1).lerp(_o2, 0.62); H.ziel.y += 0.07; }
      H.richtung = (H.richtung || new THREE.Vector3()).copy(_fw).setY(-0.35).normalize();
      H.flaeche = (H.flaeche || new THREE.Vector3()).set(0, -1, 0); H.pol = (H.pol || new THREE.Vector3()).copy(_fw).multiplyScalar(-0.4).setY(-1);
      H.faust = 0.35; H.zeige = 0; H.daumenHoch = false; H.w = 1; H.sitz = true;
    }
    sitzHand = true;
  };
  const blickAnwenden = (dt) => {
    if (!KOPF) return;
    let zy = 0, zp = 0;
    if (blickZiel) {
      KOPF.updateWorldMatrix(true, false); KOPF.getWorldPosition(_hp);
      huelle.getWorldQuaternion(_kq); _fw.set(0, 0, 1).applyQuaternion(_kq);
      const dx = blickZiel.x - _hp.x, dz = blickZiel.z - _hp.z, dy = blickZiel.y - _hp.y;
      let a = Math.atan2(dx, dz) - Math.atan2(_fw.x, _fw.z); a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) < 2.1) { zy = Math.max(-1.13, Math.min(1.13, a)); zp = Math.max(-0.44, Math.min(0.35, Math.atan2(dy, Math.hypot(dx, dz)))); }
    }
    blickVor = zy - bYaw; const k = 1 - Math.exp(-dt * 5); bYaw += (zy - bYaw) * k; bPitch += (zp - bPitch) * k;
    bAktiv = Math.abs(bYaw) > 0.002 || Math.abs(bPitch) > 0.002;
    if (!bAktiv) return;
    nackenVor.copy(NACKEN ? NACKEN.quaternion : KOPF.quaternion); kopfVor.copy(KOPF.quaternion);
    huelle.getWorldQuaternion(_kq); _rt.set(1, 0, 0).applyQuaternion(_kq);
    drehe(NACKEN, 0.4); drehe(KOPF, NACKEN ? 0.6 : 1);
  };
  const saison = (w) => {
    for (const t of teile) { if (t.alt) t.mesh.visible = !!w; else if (t.sommer) t.mesh.visible = !w; }
    huelle.traverse((o) => { if (o.userData && o.userData.saison) o.visible = o.userData.saison === 'w' ? !!w : !w; });
  };
  saison(false);
  // Handschuhe und Winterstiefel (Piste, Schneeballschlacht): Eckpunkte von Händen und Füßen umfärben und wieder zurück
  const hautTon = haut ? new THREE.Color(haut) : null, istHaut = (c, i) => !!hautTon && Math.abs(c.getX(i) - hautTon.r) + Math.abs(c.getY(i) - hautTon.g) + Math.abs(c.getZ(i) - hautTon.b) < 0.02;
  let handTeile = null, handAn = false;
  const handschuhe = (an, farbe = '#262a35') => {
    an = !!an; if (an === handAn) return; handAn = an;
    if (!handTeile) {
      handTeile = [];
      group.traverse((o) => {
        const g = o.isSkinnedMesh && o.geometry, c = g && g.attributes.color, si = g && g.attributes.skinIndex; if (!c || !si) return;
        const sw = g.attributes.skinWeight, kn = o.skeleton.bones, idx = [];
        for (let i = 0; i < si.count; i++) { let b = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; b = si.getComponent(i, j); } } const kb = kn[b] ? kn[b].name : ''; if (/^(Wrist|Hand|Index|Middle|Ring|Pinky|Thumb|Foot|PT)/i.test(kb) || (/^LowerLeg/i.test(kb) && istHaut(c, i))) idx.push(i); }
        if (idx.length) handTeile.push({ c, idx, alt: idx.map((i) => [c.getX(i), c.getY(i), c.getZ(i)]) });
      });
    }
    const f = new THREE.Color(farbe);
    for (const h of handTeile) { h.idx.forEach((i, k) => (an ? h.c.setXYZ(i, f.r, f.g, f.b) : h.c.setXYZ(i, ...h.alt[k]))); h.c.needsUpdate = true; }
  };
  return {
    handschuhe,
    group: huelle, mixer, namen: Object.keys(aktionen), saison, hatWinter: !!winter,
    spiele(name, { einmal = false, tempo = 1, blende = 0.25 } = {}) {
      const a = aktionen[name] || aktionen.Idle;
      if (!a) return;
      a.timeScale = tempo * (RUHIG[name] ? eigenTempo : 1);
      if (a === jetzt) return;
      a.reset(); a.setLoop(einmal ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = einmal;
      if (!einmal && RUHIG[name]) a.time = Math.random() * a.getClip().duration;   // irgendwo im Ablauf einsteigen
      if (jetzt) a.crossFadeFrom(jetzt, blende, true);
      a.play(); jetzt = a; jetztName = name;
    },
    // eine Bewegung an einer Stelle festhalten (0…1) – z. B. weiter Schritt im Sprung
    standbild(name, u) { const a = aktionen[name]; if (!a) return; if (a !== jetzt) this.spiele(name, { blende: 0.1 }); a.timeScale = 0; const z = u * a.getClip().duration; a.time += (z - a.time) * 0.35; },
    get aktion() { return jetztName; },
    blick(ziel) { blickZiel = ziel || null; },
    redet(v) { redetZiel = v ? 1 : 0; },
    nicken() { nickT = NICK; },
    laecheln(v) { lachZiel = v === undefined ? null : v; },   // −1 traurig … 1 strahlend, null = von selbst
    geste(art) { if (GESTE[art]) { gesteArt = art; gesteT = GESTE[art]; } },
    pose(art, dauer) { if (poseT > 0 || poseArt) poseEnde(); if (art && POSEN[art] && ARMOK) { poseArt = art; poseT = poseD = dauer || POSEN[art]; } },   // dauer: z. B. lange im Fotomodus
    get poseAktiv() { return poseT > 0 ? poseArt : null; },
    get augen() { return AUGEN ? AUGEN.map((a) => a.idx.length + ' ' + GES.map((v) => v.toFixed(2)).join('/')) : null; },
    hand: HAND, armOk: ARMOK,
    lehnen(w) { lehnW = w || 0; },
    bodenHoehe: () => bodenAn ? group.position.y * (huelle.scale.y || 1) : 0,   // Belag über dem Gelände an dieser Stelle (nicht während der Fahrhaltung lesen)
    fahren(o, sofort) { if (o) FAHR = o; else if (sofort) fahrEnde(); else FAHR = null; },
    augenZu(v) { augenZu = !!v; },
    schlafen(v) { schlafZiel = v ? 1 : 0; },   // Kopf zur Seite und nach vorn, Augen zu (Foto „eingeschlafen“, müde Figuren)
    handPos(s, v) { const A = ARM[s]; if (!A || !A.M) return null; return wp(A.M, v); },
    schulter(s, v) { const A = ARM[s]; if (!A || !A.O) return null; return wp(A.O, v); },
    // tisch = Höhe der Hände, wenn die Person am Tisch sitzt (sonst liegen sie auf den Oberschenkeln)
    sitzen(v, h, tisch = 0, posen = false) { sitzt = !!v; sitzTun = !!v && posen; sitzTisch = tisch; if (h) sitzH = h; group.position.y = 0; group.position.z = 0; },
    update(dt) {
      for (const s of ['L', 'R']) if (fussVor[s]) { const F = knochen['Foot' + s]; F.position.copy(fussVor[s].p); F.quaternion.copy(fussVor[s].q); fussVor[s] = null; }   // Füße zurückgeben: der Mixer schreibt unveränderte Werte nicht neu
      if (sitzt) BEINE.forEach((b, i) => b.quaternion.copy(ruhe[i]));   // nicht aufaddieren, falls Idle die Beine nicht bewegt
      if (atemAn) BRUST.quaternion.copy(brustVor);
      if (ikVor.size) { for (const [b, q] of ikVor) b.quaternion.copy(q); ikVor.clear(); }   // IK nicht aufaddieren
      if (schlafAn) KOPF.quaternion.copy(kopfSchlafVor);
      if (redeAn) KOPF.quaternion.copy(kopfRedeVor);
      if (bAktiv) { if (NACKEN) NACKEN.quaternion.copy(nackenVor); KOPF.quaternion.copy(kopfVor); }   // Blick nicht aufaddieren, falls ein Clip den Kopf nicht bewegt
      mixer.update(dt);
      // Schuhe stehen AUF dem Boden: drinnen liegt der Belag 10 cm höher als das Gelände (vorher sanken die Füße ein)
      if (!sitzt && BODEN.fn && huelle.parent === BODEN.szene) { group.position.y = Math.max(0, BODEN.fn(huelle.position.x, huelle.position.z) - huelle.position.y) / (huelle.scale.y || 1); bodenAn = true; }
      else if (bodenAn && !sitzt) { group.position.y = 0; bodenAn = false; }
      if (sitzt) sitzPose();
      // Atmen: Brustkorb hebt sich kaum sichtbar (≈1°, alle 4–5 s) – nur im Stehen/Sitzen
      atemT += dt; atemAn = !!BRUST && !!RUHIG[jetztName];
      if (atemAn) { brustVor.copy(BRUST.quaternion); winkel(BRUST, Math.sin(atemT * 6.2832 * atemHz + atemPhase) * 0.02 - 0.005); }
      lehnAnwenden();
      if ((FAHR || fahrW > 0) && !sitzt && knochen.UpperLegL) fahrPose(dt);
      blickAnwenden(dt);
      redetW += (redetZiel - redetW) * Math.min(1, dt * 6);
      if (nickT > 0) nickT = Math.max(0, nickT - dt);
      if (gesteT > 0) gesteT = Math.max(0, gesteT - dt);
      redeAn = !!KOPF && (redetW > 0.02 || nickT > 0 || gesteT > 0);
      if (redeAn) { kopfRedeVor.copy(KOPF.quaternion); redeT += dt; winkel(KOPF, (Math.sin(redeT * 7.1) * 0.6 + Math.sin(redeT * 2.9 + 1.3) * 0.4) * 0.075 * redetW + (nickT > 0 ? Math.sin(Math.PI * (1 - nickT / NICK)) * 0.16 : 0));
        if (gesteT > 0) {   // weich ein- und aus (Sinus-Hülle), Ausschläge wie beim Menschen klein
          const p = 1 - gesteT / GESTE[gesteArt], h = Math.sin(Math.PI * p);
          if (gesteArt === 'schuetteln') { _q.setFromAxisAngle(_ay, Math.sin(p * Math.PI * 4) * 0.2 * h); KOPF.quaternion.multiply(_q); }
          else if (gesteArt === 'neigen') { _q.setFromAxisAngle(_az, 0.15 * h); KOPF.quaternion.multiply(_q); winkel(KOPF, -0.04 * h); }
          else if (gesteArt === 'lachen') winkel(KOPF, -(0.07 + Math.abs(Math.sin(p * Math.PI * 5)) * 0.06) * h);
          else if (gesteArt === 'senken') winkel(KOPF, 0.24 * h);
          else if (gesteArt === 'zucken') { _q.setFromAxisAngle(_az, 0.09 * h); KOPF.quaternion.multiply(_q); winkel(KOPF, -0.05 * h); }
        } }
      schlafW += (schlafZiel - schlafW) * Math.min(1, dt * 2.5); schlafAn = !!KOPF && schlafW > 0.01;
      if (schlafAn) { kopfSchlafVor.copy(KOPF.quaternion); _q.setFromAxisAngle(_az, 0.42 * schlafW); KOPF.quaternion.multiply(_q); winkel(KOPF, 0.26 * schlafW); }
      if (!AUGEN) augenSuchen();
      if (AUGEN.length) {
        if (lidZu > 0) lidZu -= dt; else if ((blinzelIn -= dt) <= 0) { lidZu = 0.15; blinzelIn = Math.random() < 0.15 ? 0.25 : 2.2 + Math.random() * 4.5; }
        const lid = Math.max(schlafW > 0.5 || augenZu ? 1 : 0, lidZu > 0 ? Math.sin(Math.PI * Math.min(1, lidZu / 0.15)) * 1.2 : 0), g = gesteT > 0 ? gesteArt : null;
        const will = lachZiel !== null ? lachZiel : g === 'lachen' ? 1 : g === 'senken' || g === 'schuetteln' ? -0.45 : poseT > 0 ? 0.9 : blickZiel ? grund + 0.35 : grund;
        lachW += (will - lachW) * Math.min(1, dt * 5);
        // die Augen sind schneller als der Kopf; ohne Ziel wandert der Blick ab und zu
        if ((schauIn -= dt) <= 0) { schauIn = 0.8 + Math.random() * 2.6; schauZu = Math.random() < 0.45 ? 0 : (Math.random() - 0.5) * 1.2; }
        const bz = blickZiel ? Math.max(-1, Math.min(1, blickVor * 2.2)) : schauZu; blickX += (bz - blickX) * Math.min(1, dt * 14);
        const mund = redetW > 0.05 ? redetW * Math.max(0, Math.min(1, 0.45 + 0.4 * Math.sin(redeT * 15.3) + 0.35 * Math.sin(redeT * 23.7 + 1))) : g === 'lachen' ? 0.7 : 0;
        gesichtSetzen(Math.min(1, lid), Math.max(-1, Math.min(1, lachW)), blickX, mund);
      }
      // Sitzen: Hände liegen auf den Oberschenkeln (statt durch Beine und Stuhl zu hängen) – nur, wenn niemand sonst die Hände führt
      zuckW = gesteT > 0 && gesteArt === 'zucken' && !sitzt && ARMOK ? Math.sin(Math.PI * (1 - gesteT / GESTE.zucken)) * 0.9 : 0;
      if (zuckW > 0.01) zuckHaende(); else for (const s of ['R', 'L']) if (HAND[s].zuck) { HAND[s].w = 0; HAND[s].zuck = false; }
      erklW = gesteT > 0 && gesteArt === 'erklaeren' && !sitzt && ARMOK ? Math.min(1, Math.sin(Math.PI * (1 - gesteT / GESTE.erklaeren)) * 1.6) * 0.8 : 0;
      if (erklW > 0.01) { erklT += dt; erklHand(); } else if (HAND.R.erkl) { HAND.R.w = 0; HAND.R.erkl = false; }
      if (poseT > 0) { poseT = Math.max(0, poseT - dt); if (poseT > 0 && poseArt && (!sitzt || sitzTun) && ARMOK) { if (sitzt) for (const s of ['R', 'L']) if (HAND[s].sitz) { HAND[s].w = 0; HAND[s].sitz = false; } poseHaende(); } else poseEnde(); }
      if (rueckenTeil) { rkT += dt; const lauf = jetztName === 'Run' ? 1 : jetztName === 'Walk' ? 0.45 : 0, f = jetztName === 'Run' ? 11 : 6.5;   // Rucksack wippt mit
        rueckenTeil.rotation.x += (Math.sin(rkT * f) * 0.07 * lauf - rueckenTeil.rotation.x) * Math.min(1, dt * 10); rueckenTeil.rotation.z = Math.sin(rkT * f * 0.5) * 0.035 * lauf; }
      if (sitzt && ARMOK) sitzHaende(); else if (sitzHand) { for (const s of ['R', 'L']) if (HAND[s].sitz) { HAND[s].w = 0; HAND[s].sitz = false; } sitzHand = false; }
      armAnwenden('R'); armAnwenden('L');
    },
  };
}

// Sitzhaltung (Bogenmaß je Knochen, Absenken in Modell-Einheiten) – für Tests einstellbar: SITZ.ober = …
export const SITZ = { ober: -1.45, unter: 1.5, tief: -0.42 };

// Namensschild über dem Kopf (Sprite mit Leinwand), blendet nach Entfernung aus
// Bildschirmlicht eines Handys (weicher, heller Fleck) – wird nur im Foto aus der Welt eingeschaltet
let _glanzMat = null;
function handyGlanzMat() {
  if (_glanzMat) return _glanzMat;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(225,245,255,1)'); r.addColorStop(0.35, 'rgba(150,215,255,0.75)'); r.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  _glanzMat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
  return _glanzMat;
}
export function namensschild(text, farbe = '#2b3a55') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const x = cv.getContext('2d');
  x.font = 'bold 60px system-ui, sans-serif';
  const w = Math.min(500, x.measureText(text).width + 64);
  x.fillStyle = 'rgba(255,255,255,0.92)'; rund(x, (512 - w) / 2, 22, w, 84, 42); x.fill();
  x.fillStyle = farbe; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true, toneMapped: false }));
  s.scale.set(1.2, 0.3, 1); s.position.y = 2.05; s.renderOrder = 20; s.userData.namensschild = true;   // im Foto aus der Welt ausgeblendet
  return s;
}
function rund(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
