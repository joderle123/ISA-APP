// Lycée-Simulator – Laufen und Kamera. Schlank und nur für das Lycée: Figur mit Kreis-Kollision gegen die Kästen der Welt
// (welt.js → kasten) und gegen Personen; Kamera hinter der Figur, dreht mit Maus/Finger (input.look), weicht Wänden aus
// und bleibt drinnen unter der Decke. Bewegung relativ zur Blickrichtung (W = vom Betrachter weg).
import { BODEN } from './figuren.js';
import * as THREE from 'three';

// Annäherung, die bei 30, 60 und 120 Bildern pro Sekunde gleich schnell ist
const weichZu = (dt, k) => 1 - Math.exp(-k * dt);
const R = 0.34;            // Radius der Figur (loese: eigener Wert möglich, z. B. Riesenball)
const GEHEN = 2.1, RENNEN = 4.6;

export function createSteuerung({ camera, input, welt, figur = null }) {
  const pos = new THREE.Vector3(0, 0, 30);
  const s = {
    pos, yaw: Math.PI, tempo: 0, frei: true, laeuft: false,
    figur, hindernisse: [], extraBoxen: [],                 // Personen: { x, z, r }
    cam: { yaw: Math.PI, pitch: 0.24, dist: 5.2, ziel: 5.2, minPitch: -0.15, maxPitch: 1.1 },
    fokus: null, gegenSchuss: false,      // gegenSchuss: Kamera über die Schulter des Gegenübers auf dich (Schuss/Gegenschuss)
                                // Gesprächs-Blick: { x, y, z } oder null
  };
  // nur Kästen, die auf Schulterhöhe im Weg stehen
  const wand = welt.kasten.filter((k) => k.y1 > 0.35 && k.y0 < 1.6);
  // grobes Raster: 4 m
  const RAST = 4, gitter = new Map();
  const key = (i, j) => i * 10007 + j;
  for (const k of wand) {
    for (let i = Math.floor(k.x0 / RAST); i <= Math.floor(k.x1 / RAST); i++) for (let j = Math.floor(k.z0 / RAST); j <= Math.floor(k.z1 / RAST); j++) {
      const kk = key(i, j); if (!gitter.has(kk)) gitter.set(kk, []); gitter.get(kk).push(k);
    }
  }
  // Worauf man stehen kann (Bänke, Tische, Mauern, Rampen-Kisten): Oberkanten bis 3 m
  const tritt = new Map();
  for (const k of wand) { if (k.y1 >= 3 || k.x1 - k.x0 < 0.12 || k.z1 - k.z0 < 0.12) continue;
    for (let i = Math.floor(k.x0 / RAST); i <= Math.floor(k.x1 / RAST); i++) for (let j = Math.floor(k.z0 / RAST); j <= Math.floor(k.z1 / RAST); j++) { const kk = key(i, j); if (!tritt.has(kk)) tritt.set(kk, []); tritt.get(kk).push(k); } }
  // höchste Fläche unter den Füßen (nur, was man schon erreicht hat: höchstens 0,25 m über der Fußhöhe)
  s.podeste = [];   // zusätzliche Flächen (Hof-Ausbau): { x0, x1, z0, z1, y1 } oder { x, z, r, y1 }
  s.bodenUnter = (x, z, y) => {
    let b = 0; const q = 0.12, l = tritt.get(key(Math.floor(x / RAST), Math.floor(z / RAST)));
    if (l) for (const k of l) if (k.y1 <= y + 0.25 && k.y1 > b && x > k.x0 - q && x < k.x1 + q && z > k.z0 - q && z < k.z1 + q) b = k.y1;
    for (const k of s.extraBoxen) if (k.y1 <= y + 0.25 && k.y1 > b && x > k.x0 - q && x < k.x1 + q && z > k.z0 - q && z < k.z1 + q) b = k.y1;
    for (const k of s.podeste) if (k.y1 <= y + 0.25 && k.y1 > b && (k.r ? Math.hypot(x - k.x, z - k.z) < k.r + q : x > k.x0 - q && x < k.x1 + q && z > k.z0 - q && z < k.z1 + q)) b = k.y1;
    return b;
  };
  const nahe = (x, z) => {
    const out = new Set(), i0 = Math.floor((x - 1) / RAST), i1 = Math.floor((x + 1) / RAST), j0 = Math.floor((z - 1) / RAST), j1 = Math.floor((z + 1) / RAST);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = gitter.get(key(i, j)); if (l) for (const k of l) out.add(k); }
    return out;
  };
  function loese(x, z, h = 0, R = 0.34) {
    for (let iter = 0; iter < 3; iter++) {
      for (const k of s.extraBoxen.length ? [...nahe(x, z), ...s.extraBoxen] : nahe(x, z)) {   // extraBoxen: zeitweise Wände (z. B. Bande der Eisbahn)
        if (h > 0.05 && k.y1 <= h + 0.05) continue;   // im Sprung (Skateboard) darüber hinweg
        const cx = Math.max(k.x0, Math.min(x, k.x1)), cz = Math.max(k.z0, Math.min(z, k.z1));
        const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if (d2 >= R * R) continue;
        if (d2 > 1e-8) { const d = Math.sqrt(d2), p = (R - d) / d; x += dx * p; z += dz * p; }
        else {   // Mittelpunkt im Kasten: kürzester Weg hinaus
          const l = [x - k.x0, k.x1 - x, z - k.z0, k.z1 - z], m = Math.min(...l);
          if (m === l[0]) x = k.x0 - R; else if (m === l[1]) x = k.x1 + R; else if (m === l[2]) z = k.z0 - R; else z = k.z1 + R;
        }
      }
      for (const h of s.autos || []) {   // fahrende Autos (verkehr.js): nicht hindurchlaufen
        const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), min = R + h.r;
        if (d < min && d > 1e-5) { x = h.x + dx / d * min; z = h.z + dz / d * min; }
      }
      for (const h of s.hindernisse) {
        const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), min = R + (h.r || 0.3);
        if (d < min && d > 1e-5) { x = h.x + dx / d * min; z = h.z + dz / d * min; }
      }
    }
    return [x, z];
  }
  s.loese = loese;

  // ---------- Skateboard (Minispiel in der Skate-Ecke) ----------
  // s.brett = { y, vy, ueber: Set, start, bereich: [x0, x1, z0, z1], onTrick(name, punkte), onRaus() }. Das Brett rollt
  // weiter (Schwung), lenkt träger als Laufen, Sprung mit Leertaste/Knopf; niedrige Hindernisse im Sprung überwinden = Punkte.
  s.brett = null;
  // Skaten (Auftrag 19.11.: „detaillierter, schwieriger“): Anschieben baut Schwung langsam auf, links/rechts lenkt (träger
  // bei Tempo). Sprung: Taste halten = aufladen, loslassen = Pop (höher). In der Luft: Trick (Kickflip, Shove-it, 180) –
  // muss vor der Landung fertig sein, sonst Sturz. Schief gelandet (in der Luft zu stark gelenkt) = Sturz. Sprungtaste kurz vor
  // der Landung = saubere Landung (Bonus). Auf Kanten (Bank, Mäuerchen) landen = Grind mit Gleichgewicht (gegensteuern).
  // Hilfe (Dez. 2026, „Skaten muss unbedingt verbessert werden“; b.hilfe, Standard an): Trick-Knopf am Boden = Sprung mit Trick
  // in einem Druck, höherer Pop, nicht fertige Tricks zählen ab gut der Hälfte (sonst wackelig, kein Sturz), kein „schief
  // gelandet“, gegen etwas fahren bremst nur, Kanten ziehen beim Landen an (Grind-Magnet), Gleichgewicht ruhiger, verlorenes
  // Gleichgewicht = abspringen statt stürzen, Trick-Knopf auf der Kante = mit Trick abspringen. b.onWackel(text) meldet das.
  const TRICKS = { kickflip: { name: 'Kickflip', dauer: 0.42, p: 3 }, shove: { name: 'Pop Shove-it', dauer: 0.4, p: 3 }, dreh: { name: '180', dauer: 0.5, p: 4 } };
  function brettUpdate(dt, st) {
    const b = s.brett, c = s.cam;
    const dauer = (art) => TRICKS[art].dauer * (b.hilfe ? 0.8 : 1);
    const wackel = (t) => { if (b.onWackel) b.onWackel(t); };
    // Grind beenden mit Punkten (Ende der Kante, abspringen, Trick von der Kante)
    const grindPunkte = () => { const G2 = b.grind; if (G2 && G2.t > 0.25 && b.onTrick) b.onTrick('Grind ' + G2.t.toFixed(1) + ' s', Math.max(1, Math.round(G2.t * 3))); };
    const mx = s.frei ? st.move.x : 0, my = s.frei ? st.move.y : 0;
    const g = s.figur && s.figur.group;
    b.uhr = (b.uhr || 0) + dt;
    // ---------- Sturz: liegen bleiben, Brett rollt weg, dann wieder drauf ----------
    if (b.sturz > 0) {
      b.sturz -= dt; s.tempo = Math.max(0, s.tempo - dt * 6); b.y = 0; b.vy = 0;
      if (b.mesh) { b.mesh.position.x += dt * 1.2; b.mesh.rotation.z += dt * 5; }
      if (s.figur) { g.position.set(pos.x, 0, pos.z); g.rotation.set(0, s.yaw + Math.PI / 2, 0); s.figur.spiele(b.sturz > 0.6 ? 'HitRecieve' : 'Idle', { einmal: true }); if (s.figur.fahren) s.figur.fahren(null); }
      if (b.sturz <= 0) { b.trick = null; b.dreh = 0; if (b.mesh) { b.mesh.position.set(0, 0, 0); b.mesh.rotation.set(0, 0, 0); } }
      s.laeuft = false; return;
    }
    const sturz = (grund) => { b.sturz = 1.4; b.grind = null; b.trick = null; b.lade = null; s.tempo *= 0.3; if (b.onSturz) b.onSturz(grund); };
    const amBoden = b.y <= 0 && !b.grind;
    if (amBoden) {
      const will = my > 0.2 ? (b.vmax || 6.2) * Math.min(1, my) : 0;   // freie Fahrt: Brett 7,4 m/s, Trottinette 9,5 m/s
      if (will > s.tempo) s.tempo += (will - s.tempo) * dt * (b.antrieb || 0.9);          // anschieben: Schwung kommt langsam
      else s.tempo = Math.max(0, s.tempo - dt * (my < -0.3 ? 4.5 : 0.3));   // rollen / bremsen (zurück)
      s.yaw -= mx * dt * ((b.lenk || 2.1) - Math.min(1.1, s.tempo * (b.lenk ? 0.11 : 0.16)));
      b.luftDreh = 0;
    } else if (!b.grind) { const d = mx * dt * 1.1; s.yaw -= d; b.luftDreh = (b.luftDreh || 0) + d; }
    // ---------- Kicker-Rampe: mit Schwung in Fahrtrichtung drüber = Absprung (je schneller, desto höher) ----------
    if (amBoden && s.tempo > 2.2 && s.kicker) for (const k of s.kicker) {
      if (pos.x < k.x0 || pos.x > k.x1 || pos.z < k.z0 || pos.z > k.z1) continue;
      if (Math.sin(s.yaw) * k.dx + Math.cos(s.yaw) * k.dz < 0.55) continue;
      // 10.12.2026: Rampe = über die Kante abheben; Quarterpipe (wende) = hochfahren und mit Blick zurück wieder runter
      if (k.wende) { b.vy = 2.6 + s.tempo * 0.62; b.y = 0.05; s.yaw += Math.PI; c.yaw += Math.PI; s.tempo *= 0.85; }
      else { b.vy = 1.4 + s.tempo * 0.55; b.y = (k.hoch || 0) + 0.05; }
      b.ueber = new Set(); b.start = s.tempo; b.pop = 0.3; b.luftDreh = 0; b.air = { y0: b.y, max: b.y, art: k.wende ? 'Quarterpipe-Air' : 'Rampen-Air' };
      if (b.onKicker) b.onKicker(k.wende); break;
    }
    // ---------- Pop: halten = aufladen, loslassen = springen ----------
    if ((st.jump || st.jumpHeld) && s.frei) {   // halten = aufladen (jump allein gilt nur im ersten Bild)
      if (amBoden && b.lade == null && !b.sprungGehalten) b.lade = 0;
      if (b.lade != null) b.lade = Math.min(0.45, b.lade + dt);
      if (!amBoden && !b.sprungGehalten) b.landeDruck = b.uhr;   // kurz vor der Landung gedrückt
      b.sprungGehalten = true;
    } else {
      if (b.lade != null && (amBoden || b.grind)) { if (b.grind) grindPunkte(); b.vy = (b.hilfe ? 3.5 : 3.1) + b.lade * 3.4; b.ueber = new Set(); b.start = s.tempo; b.pop = b.lade; b.grind = null; b.trick = null; b.luftDreh = 0; b.y = Math.max(b.y, 0.001); }
      b.lade = null; b.sprungGehalten = false;
    }
    // ---------- Trick in der Luft ----------
    if (b.trickWunsch) {
      const art = b.trickWunsch;
      if (b.y > 0.12 && !b.trick && !b.grind) b.trick = { art, t: 0 };
      else if (b.hilfe && b.grind && b.lade == null) {   // von der Kante mit Trick abspringen
        grindPunkte(); b.grind = null; b.vy = 3.6; b.ueber = new Set(); b.start = s.tempo; b.pop = 0.25; b.luftDreh = 0; b.trick = { art, t: 0 };
      } else if (b.hilfe && amBoden && b.lade == null && !b.trick) {   // Sprung und Trick mit einem Druck
        b.vy = 3.9; b.y = 0.001; b.ueber = new Set(); b.start = s.tempo; b.pop = 0.25; b.luftDreh = 0; b.trick = { art, t: 0 };
      }
      b.trickWunsch = null;
    }
    if (b.trick) b.trick.t += dt;
    // ---------- Bewegung ----------
    const nx = pos.x + Math.sin(s.yaw) * s.tempo * dt, nz = pos.z + Math.cos(s.yaw) * s.tempo * dt;
    const [x, z] = loese(nx, nz, b.grind ? b.y + 0.1 : b.y);
    if (s.tempo * dt > 0.001 && Math.hypot(x - pos.x, z - pos.z) < s.tempo * dt * 0.5) {
      if (s.tempo > (b.crash || 4.6) && amBoden) { if (b.hilfe) { s.tempo *= 0.25; wackel('Rums! Gerade noch gehalten'); } else sturz('Mit Vollgas gegen etwas gefahren'); }
      else s.tempo *= 0.5;
    }
    pos.x = x; pos.z = z;
    // ---------- Grind: auf einer Kante entlang, Gleichgewicht halten ----------
    if (b.grind) {
      const k = b.grind.k, G2 = b.grind;
      G2.t += dt; G2.bal += ((Math.random() - 0.5) * (b.hilfe ? 1.3 : 2.4) + G2.bal * (b.hilfe ? 0.7 : 1.5)) * dt + mx * dt * 2.2;
      if (b.onGrind) b.onGrind(dt, G2.bal);
      s.tempo = Math.max(1.2, s.tempo - dt * 0.6);
      if (Math.abs(G2.bal) > 1) {
        if (b.hilfe) { grindPunkte(); b.grind = null; b.vy = 0.8; b.ueber = new Set(); wackel('Abgesprungen – Gleichgewicht weg'); }
        else sturz('Gleichgewicht verloren');
      }
      else if (x < k.x0 - 0.05 || x > k.x1 + 0.05 || z < k.z0 - 0.05 || z > k.z1 + 0.05) {   // Ende der Kante: abspringen
        grindPunkte();
        b.grind = null; b.vy = 0.6; b.ueber = new Set();
      } else { b.y = k.y1; b.vy = 0; }
    } else if (b.y > 0 || b.vy > 0) {
      const vor = b.y;
      b.vy -= 11 * dt; b.y = Math.max(0, b.y + b.vy * dt);
      if (b.air && b.y > b.air.max) b.air.max = b.y;
      for (const k of nahe(x, z)) {
        if (k.y1 > 0.2 && k.y1 <= vor + 0.05 && x > k.x0 - 0.1 && x < k.x1 + 0.1 && z > k.z0 - 0.1 && z < k.z1 + 0.1) b.ueber.add(k);
        // auf einer Kante landen (0,25–0,8 m hoch, schmal genug): Grind
        const breit = Math.min(k.x1 - k.x0, k.z1 - k.z0), mg = b.hilfe ? 0.3 : 0;   // Hilfe: Kante zieht an
        if (b.vy < 0 && k.y1 >= 0.25 && k.y1 <= 0.8 && breit < 1.2 && vor >= k.y1 - 0.02 && b.y <= k.y1 + 0.02 && x > k.x0 - mg && x < k.x1 + mg && z > k.z0 - mg && z < k.z1 + mg) {
          const fertig = !b.trick || b.trick.t >= dauer(b.trick.art), knapp = !fertig && b.hilfe && b.trick.t >= dauer(b.trick.art) * 0.55;
          if (!fertig && !b.hilfe) { sturz('Trick nicht fertig'); break; }
          if (b.hilfe) {   // auf die Kante setzen und längs ausrichten
            const lx = k.x1 - k.x0 > k.z1 - k.z0;
            if (lx) { pos.z = Math.min(k.z1 - 0.02, Math.max(k.z0 + 0.02, pos.z)); s.yaw = Math.sin(s.yaw) >= 0 ? Math.PI / 2 : -Math.PI / 2; }
            else { pos.x = Math.min(k.x1 - 0.02, Math.max(k.x0 + 0.02, pos.x)); s.yaw = Math.cos(s.yaw) >= 0 ? 0 : Math.PI; }
          }
          b.grind = { k, bal: (Math.random() - 0.5) * (b.hilfe ? 0.15 : 0.3), t: 0 }; b.y = k.y1; b.vy = 0;
          if (b.trick && (fertig || knapp) && b.onTrick) b.onTrick(TRICKS[b.trick.art].name + ' auf die Kante', TRICKS[b.trick.art].p);
          b.trick = null; break;
        }
      }
    }
    // ---------- Landung ----------
    if (!b.grind && b.y <= 0 && b.vy < 0 && !(b.sturz > 0)) {
      b.vy = 0;
      let tr = b.trick && TRICKS[b.trick.art];
      const halb = tr && b.trick.t < dauer(b.trick.art);
      if (halb && b.hilfe && b.trick.t < dauer(b.trick.art) * 0.55) { tr = null; b.start = 0; b.pop = 0; s.tempo *= 0.7; wackel('Wackelig – Trick nicht fertig. Früher drücken!'); }
      if (halb && !b.hilfe) sturz('Zu früh gelandet – Trick nicht fertig');
      else if (!b.hilfe && Math.abs(b.luftDreh || 0) > 0.55) sturz('Schief gelandet');
      else {
        const sauber = b.landeDruck && b.uhr - b.landeDruck < 0.18;
        let name = '', p = 0;
        if (tr) { name = tr.name; p = tr.p; }
        if (b.ueber.size) { name = (name ? name + ' über ' : 'Über ') + (b.ueber.size > 1 ? 'zwei Hindernisse' : 'das Hindernis'); p += 2 * b.ueber.size; }
        if (b.air) { const hm = Math.max(0, b.air.max); name = (name ? name + ' · ' : '') + b.air.art + ' ' + hm.toFixed(1).replace('.', ',') + ' m'; p += 2 + Math.round(hm * 2); b.air = null; }
        if (!name && b.start > 1.5 && (b.pop || 0) > 0.12) { name = 'Ollie'; p = 1; }
        else if (!name && b.start > 1.5) { name = 'Hüpfer'; p = 0; }
        if (sauber && p) { name += ' · sauber gelandet'; p += 1; }
        if (p && b.onTrick) b.onTrick(name, p);
      }
      b.trick = null; b.ueber = new Set(); b.landeDruck = 0;
    }
    const [x0, x1, z0, z1] = b.bereich;
    if (pos.x < x0 || pos.x > x1 || pos.z < z0 || pos.z > z1) b.onRaus();
    pos.y = b.y;
    // ---------- Darstellung: Figur seitlich auf dem Brett, neigt sich in Kurven, Brett dreht beim Trick ----------
    if (s.figur) {
      if (g.rotation.order !== 'YXZ') g.rotation.order = 'YXZ';
      const tr = b.trick && TRICKS[b.trick.art], u = tr ? Math.min(1, b.trick.t / dauer(b.trick.art)) : 0;
      const dreh = tr && b.trick.art === 'dreh' ? Math.PI * u : 0;
      g.position.set(pos.x, b.y + (b.lade != null && !b.mesh ? -0.05 * (b.lade / 0.45) : 0), pos.z);
      g.rotation.set(-mx * 0.16 * Math.min(1, s.tempo / 3) + (b.grind ? b.grind.bal * 0.25 : 0), s.yaw + Math.PI / 2 + dreh, 0);
      const schub = !!b.mesh && amBoden && b.lade == null && !(b.sturz > 0) && my > 0.2 && s.tempo < (b.vmax || 6.2) * 0.85;   // anschieben: Fuß stößt sich ab (figuren.js)
      s.figur.spiele('Idle');
      if (b.mesh) { b.mesh.rotation.set(tr && b.trick.art === 'kickflip' ? Math.PI * 2 * u : 0, tr && b.trick.art === 'shove' ? Math.PI * u : 0, 0); b.mesh.position.y = (b.y > 0 ? Math.sin(u * Math.PI) * 0.12 : 0) + (BODEN.fn ? Math.max(0, BODEN.fn(pos.x, pos.z) - b.y) : 0); }   // Räder auf dem Belag, nicht darin
      if (b.roller && s.figur.fahren) {   // Trottinette: Füße aufs Trittbrett, Hände an den Lenker
        const F = b.fahr = b.fahr || { art: 'trotti', deck: 0.133, griffe: b.roller.userData.griffe }; F.schub = amBoden && b.lade == null && !(b.sturz > 0) && my > 0.2 && s.tempo < (b.vmax || 6.2) * 0.8;
        F.hocke = b.lade != null ? b.lade / 0.45 * 0.6 : b.y > 0.05 ? 0.35 : 0; F.lenk = mx; s.figur.fahren(F); s.figur.lehnen(0);
        b.roller.position.y = BODEN.fn ? Math.max(0, BODEN.fn(pos.x, pos.z) - b.y) : 0;
      } else if (b.mesh && s.figur.fahren) {   // Fahrhaltung (figuren.js): Knie gebeugt, Arme im Gleichgewicht; beim Anschieben nur auf dem Brett stehen
        const F = b.fahr = b.fahr || { deck: 0.128, breit: 0.19, vorn: -1 }; F.schub = schub; F.luft = b.y > 0.05 && !b.grind; F.lenk = b.grind ? b.grind.bal : mx * 0.6;
        F.hocke = b.lade != null ? 0.4 + b.lade / 0.45 * 0.6 : F.luft ? 0.6 : b.grind ? 0.4 : 0.1 + Math.min(0.25, s.tempo * 0.04); s.figur.fahren(F); s.figur.lehnen(0);
      } else if (s.figur.lehnen) s.figur.lehnen(b.lade != null ? 0.18 : 0.08);
    }
    if (!st.look.dx && s.tempo > 0.5) { let d = s.yaw - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * weichZu(dt, 1.4); }
    s.laeuft = s.tempo > 0.3;
  }
  // Hinsetzen (Stuhl): Figur sitzt, bis man sich bewegt
  s.sitzt = false;
  s.sitzSuche = null;   // (x, z) → { x, z, rot, h } nächster Sitz (aus der Welt)
  s.setzen = (x, z, yaw) => { const sp = s.sitzSuche && s.sitzSuche(x, z); if (sp) { x = sp.x; z = sp.z; yaw = sp.rot; }
    s.teleport(x, z, yaw); s.sitzt = true; if (s.figur && s.figur.sitzen) s.figur.sitzen(true, sp ? sp.h || 0.47 : 0.47); };
  const aufstehen = () => { if (!s.sitzt) return; s.sitzt = false; if (s.figur && s.figur.sitzen) s.figur.sitzen(false); pos.x += Math.sin(s.yaw) * -0.5; pos.z += Math.cos(s.yaw) * -0.5; };
  s.teleport = (x, z, yaw) => { if (s.sitzt) { s.sitzt = false; if (s.figur && s.figur.sitzen) s.figur.sitzen(false); } sprungAus(); pos.set(x, 0, z); if (yaw !== undefined) { s.yaw = yaw; s.cam.yaw = yaw; } s.tempo = 0; if (s.figur) { s.figur.group.position.copy(pos); s.figur.group.rotation.set(0, s.yaw, 0); } yawAlt = null; kamera(1, true); };

  // Strahl gegen Kästen (für die Kamera): kleinster Treffer-Abstand t in [0, maxT]
  // auch dünne Dächer zählen (Haltestelle, Vordach, Pergola) und große Hängeschilder: sonst schaut man von oben auf das Dach statt auf die Figur
  const alle = welt.kasten.filter((k) => k.y1 - k.y0 > 0.5).concat((welt.alleKaesten || []).filter((k) => k.y1 - k.y0 <= 0.5 && k.y0 > 1.9 && k.y1 < 3.55 && k.x1 - k.x0 > 1.1 && k.z1 - k.z0 > 1.1 && k.art !== 'licht'), (welt.alleKaesten || []).filter((k) => k.y0 > 1.9 && k.y1 < 3.55 && k.y1 - k.y0 > 0.5 && Math.max(k.x1 - k.x0, k.z1 - k.z0) > 1.1 && Math.max(k.x1 - k.x0, k.z1 - k.z0) < 6 && k.art !== 'licht' && k.art !== 'glas'));
  function strahl(o, d, maxT) {
    let best = maxT;
    for (const k of alle) {
      let t0 = 0, t1 = best;
      const ax = [[o.x, d.x, k.x0 - 0.15, k.x1 + 0.15], [o.y, d.y, k.y0 - 0.15, k.y1 + 0.15], [o.z, d.z, k.z0 - 0.15, k.z1 + 0.15]];
      let ok = true;
      for (const [oo, dd, a, b] of ax) {
        if (Math.abs(dd) < 1e-6) { if (oo < a || oo > b) { ok = false; break; } continue; }
        let ta = (a - oo) / dd, tb = (b - oo) / dd; if (ta > tb) { const q = ta; ta = tb; tb = q; }
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 > 0.05 && t0 < best) best = t0;
    }
    return best;
  }
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _ziel = new THREE.Vector3(), _blick = new THREE.Vector3();
  let camDist = 5.2;
  // Spielgefühl (Qualitätsrunde 1): Schritte hörbar, Blick weitet sich beim Rennen, Stufen weich, Figur zappelt im Stand
  let schrittWeg = 0, fovJetzt = 0, idleZeit = 0, atem = 0, letzterSchuss = null;
  // Körper neigt sich in Kurven und beim Anlaufen (wie in großen Third-Person-Spielen)
  let neigZ = 0, neigX = 0, yawAlt = null, tempoAlt = 0;
  let blickPause = 9, vorX = 0, vorZ = 0;
  const seiteFuer = { f: null, sg: 1 };
  s.onSchritt = null;
  function kamera(dt, sofort) {
    // Höhe weich nachführen: nach oben träge (man sieht den Sprung), nach unten schneller
    { const zy = s.brett || s.fokus ? 0 : pos.y; camY = sofort ? zy : camY + (zy - camY) * weichZu(dt, (L.luft && zy > camY ? 3.2 : 7)); if (Math.abs(camY) < 0.002) camY = 0; }
    if (s.kameraAus) return;   // Minispiel (Basketball) führt die Kamera selbst
    const c = s.cam;
    const raum = welt.raumBei(pos.x, pos.z);
    const decke = raum ? (raum.decke || 3.6) : 40;
    const innen = !!raum;
    // Gesprächsblick: über die Schulter auf das Gegenüber
    let schnitt = false;
    if (s.fokus) {
      // Schuss/Gegenschuss: beide Kameras auf derselben Seite der Blickachse (180°-Regel), harter Schnitt beim Wechsel
      const f = s.fokus;
      // Seite der Schulter: bevorzugt rechts; steht dort eine Wand dicht dahinter, einmal auf die andere Seite wechseln
      // (pro Gegenüber gemerkt, damit die Kamera nicht hin- und herspringt)
      if (seiteFuer.f !== f) {
        _o.set(pos.x, 1.6, pos.z);
        const a0 = Math.atan2(f.x - pos.x, f.z - pos.z), frei = (sg) => { const w = a0 + Math.PI * 0.72 * sg; _d.set(Math.sin(w), 0.06, Math.cos(w)).normalize(); return strahl(_o, _d, 2.4); };
        const r = frei(1); seiteFuer.f = f; seiteFuer.sg = r >= 1.4 ? 1 : (frei(-1) > r + 0.3 ? -1 : 1);
      }
      let gs = !!s.gegenSchuss;
      if (gs) {   // Gegenschuss nur, wenn hinter dem Gegenüber Platz ist – sonst normale Einstellung
        const a2 = Math.atan2(pos.x - f.x, pos.z - f.z) - Math.PI * 0.72 * seiteFuer.sg;
        _o.set(f.x, 1.6, f.z); _d.set(Math.sin(a2), 0.06, Math.cos(a2)).normalize();
        if (strahl(_o, _d, 2.4) < 1.8) gs = false;
        else { _o.y = 2.2; if (strahl(_o, _d, 2.4) < 1.8) gs = false; }   // auch kein Dach direkt darüber
      }
      s.gegenSchussIst = gs;
      const von = gs ? f : pos, zu = gs ? pos : f;
      const mx = (von.x + zu.x) / 2, mz = (von.z + zu.z) / 2;
      const ang = Math.atan2(zu.x - von.x, zu.z - von.z);
      const seit = ang + Math.PI * 0.72 * (gs ? -1 : 1) * seiteFuer.sg;
      _o.set(von.x, 1.6, von.z); _d.set(Math.sin(seit), 0.06, Math.cos(seit)).normalize();
      const weit = Math.max(0.7, Math.min(2.4, strahl(_o, _d, 2.4) - 0.2));   // nicht durch Wände filmen
      _ziel.set(von.x + Math.sin(seit) * weit, Math.min(decke - 0.35, 1.75), von.z + Math.cos(seit) * weit);
      atem += dt;
      _blick.set(mx * 0.35 + zu.x * 0.65, 1.45 + (s.wenigBewegung ? 0 : Math.sin(atem * 0.9) * 0.012), mz * 0.35 + zu.z * 0.65);   // Kamera „atmet“ kaum merklich
      schnitt = letzterSchuss !== null && letzterSchuss !== gs;
      letzterSchuss = gs;
    } else {
      letzterSchuss = null; seiteFuer.f = null;
      const ziel = innen ? Math.min(c.ziel, 3.6) : c.ziel;
      const pitch = innen ? Math.min(c.pitch, 0.42) : c.pitch;
      _o.set(pos.x, 1.45 + camY, pos.z);
      _d.set(-Math.sin(c.yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(c.yaw) * Math.cos(pitch)).normalize();
      const frei = strahl(_o, _d, ziel);
      // Wand oder Regal dicht hinter der Figur: Kamera nicht hineinschieben, sondern näher heran und etwas höher (über die Schulter)
      const will = Math.max(0.3, frei - 0.25);
      camDist = sofort || (will < camDist && frei < 0.6) ? will : camDist + (will - camDist) * weichZu(dt, (will < camDist ? 20 : 3));
      _ziel.copy(_o).addScaledVector(_d, camDist);
      if (camDist < 0.9) _ziel.y += (0.9 - camDist) * 0.4;
      if (s.figur && !s.brett) s.figur.group.visible = camDist > 0.5;
      if (innen) _ziel.y = Math.min(_ziel.y, decke - 0.3);
      // ein wenig in Laufrichtung vorausschauen (weich), damit man sieht, wohin man läuft
      const k3 = weichZu(dt, 2.5), vz = s.brett ? 0 : Math.min(s.tempo, 5.4) * 0.22;
      vorX += (Math.sin(s.yaw) * vz - vorX) * k3; vorZ += (Math.cos(s.yaw) * vz - vorZ) * k3;
      _blick.set(pos.x + vorX, 1.3 + (innen ? 0.05 : 0.15) + camY - (L.lande > 0 && !s.wenigBewegung ? L.lande * 0.35 : 0), pos.z + vorZ);
      if (camDist < 0.9) { const vor = (0.9 - camDist) * 4; _blick.x -= _d.x * vor; _blick.z -= _d.z * vor; _blick.y = 1.35; }   // dicht an der Wand: nach vorn schauen
    }
    if (sofort || schnitt) camera.position.copy(_ziel); else camera.position.lerp(_ziel, weichZu(dt, (s.fokus ? 4 : 12)));
    // Sichtfeld: beim Rennen ein paar Grad weiter (Gefühl von Tempo), im Gespräch etwas enger
    const basis = camera.userData.baseFov;
    if (basis) { const ziel = s.wenigBewegung ? 0 : s.fokus ? -4 : (s.tempo > 3.2 && !s.brett ? 5 : s.brett && s.tempo > 3 ? 7 : 0);   /* „Weniger Bewegung“: kein Zoomen */ fovJetzt += (ziel - fovJetzt) * weichZu(dt, (sofort ? 99 : 3)); camera.fov = basis + fovJetzt; camera.updateProjectionMatrix(); }
    camera.lookAt(_blick);
  }

  // ---------- Springen zu Fuß (25.12.2026): Leertaste / ⤒. In der Luft noch einmal = Doppelsprung mit Salto. ----------
  // Verzeiht viel: kurz vor der Landung gedrückt zählt, kurz nach der Kante auch. Niedrige Dinge kann man betreten.
  const SCHWER = 15, L = { vy: 0, luft: false, n: 0, t: 9, puffer: 0, kante: 0, salto: 0, saltoT: 0.52, hoch: 0, lande: 0, wieHoch: 0 };
  const HOCKE = { art: 'brett', deck: 0, breit: 0.13, hocke: 1, luft: false, lenk: 0 };   // im Salto: Knie angezogen
  s.sprung = L; s.darfSpringen = () => true; s.onSprung = null; s.onLandung = null; s.federt = null;   // federt(x, z, y, vy) → neue Geschwindigkeit nach oben (Trampolin) oder 0
  s.abheben = (vy, n = 1) => { L.vy = vy; L.luft = true; L.n = n; L.t = 0; L.kante = 0; L.puffer = 0; L.salto = 0; L.hoch = pos.y; };
  const sprungAus = () => { L.vy = 0; L.luft = false; L.n = 0; L.salto = 0; L.lande = 0; L.puffer = 0; pos.y = 0; };
  s.sprungAus = sprungAus;
  let camY = 0;
  function sprungTick(dt, st) {
    L.puffer = Math.max(0, L.puffer - dt); L.lande = Math.max(0, L.lande - dt); L.t += dt;
    if (st.jump && s.frei && !s.sitzt && s.darfSpringen()) L.puffer = 0.14;
    const stufe = pos.z > -2 && pos.z < -0.6 && Math.abs(pos.x) < 4.2 ? 0.16 : 0;   // Rampe zum Eingang
    let boden = Math.max(stufe, s.bodenUnter(pos.x, pos.z, pos.y));
    if (!L.luft) {
      if (boden < pos.y - 0.28) { L.luft = true; L.vy = 0; L.n = 0; L.t = 0; L.kante = 0.12; L.hoch = pos.y; }   // über die Kante gelaufen
      else pos.y += (boden - pos.y) * weichZu(dt, 14);
    }
    L.kante = Math.max(0, L.kante - dt);
    if (L.puffer > 0) {
      if (!L.luft || L.kante > 0) { s.abheben(5.75); if (s.onSprung) s.onSprung(1); }
      else if (L.viel) { if (!(L.salto > 0) && L.t > 0.08) { L.salto = 1e-4; L.puffer = 0; if (s.onSprung) s.onSprung(2); } }   // Trampolin: Saltos ohne Zusatzhöhe, so viele man schafft
      else if (L.n < 2 && L.t > 0.1) { L.vy = Math.max(L.vy, 0) * 0.25 + 5; L.n = 2; L.puffer = 0; L.salto = 1e-4; if (s.onSprung) s.onSprung(2); }
    }
    if (!L.luft) return;
    if (L.salto > 0) { L.salto = Math.min(1, L.salto + dt / L.saltoT); if (L.salto >= 1) { L.salto = 0; L.saltos = (L.saltos || 0) + 1; } }
    L.vy -= (L.vy > 0 ? SCHWER : SCHWER * 1.25) * dt; pos.y += L.vy * dt; L.hoch = Math.max(L.hoch, pos.y);
    boden = Math.max(stufe, s.bodenUnter(pos.x, pos.z, pos.y + Math.max(0, -L.vy * dt)));
    if (L.vy <= 0 && pos.y <= boden) {
      const auf = -L.vy; pos.y = boden;
      const feder = s.federt ? s.federt(pos.x, pos.z, boden, auf) : 0;
      if (feder > 0) { const n = L.saltos || 0; s.abheben(feder, 1); L.saltos = 0; if (s.onFeder) s.onFeder(feder, n); return; }
      const e = { wucht: auf, hoehe: L.hoch - boden, saltos: (L.saltos || 0) + (L.salto > 0.7 ? 1 : 0), y: boden };
      L.luft = false; L.vy = 0; L.n = 0; L.salto = 0; L.saltos = 0; L.lande = Math.min(0.22, 0.06 + auf * 0.018); if (s.onLandung) s.onLandung(e);
    }
  }
  const eisV = { x: 0, z: 0 }; let schauX = 0, schauY = 0;
  s.update = (dt) => {
    if (s.fremd) return;   // Minispiel (Streetball, Fußball) bewegt Figur und Kamera selbst
    const c = s.cam, st = input.state;
    // Blick drehen
    blickPause = (st.look.dx || st.look.dy) ? 0 : blickPause + dt;
    // der Finger liefert Sprünge: Blickbewegung über etwa drei Bilder verteilen; die Kamera dreht sofort um die Figur mit, statt hinterherzuhängen
    schauX += st.look.dx; schauY += st.look.dy; const sk = s.wenigBewegung ? 1 : weichZu(dt, 34), sx = Math.abs(schauX) < 0.05 ? schauX : schauX * sk, sy = Math.abs(schauY) < 0.05 ? schauY : schauY * sk; schauX -= sx; schauY -= sy;
    c.yaw -= sx * 0.0052; c.pitch = Math.max(c.minPitch, Math.min(c.maxPitch, c.pitch + sy * 0.0036));
    if (sx && !s.fokus && !s.kameraAus) { const w = -sx * 0.0052, cw = Math.cos(w), sw = Math.sin(w), qx = camera.position.x - pos.x, qz = camera.position.z - pos.z; camera.position.x = pos.x + qx * cw + qz * sw; camera.position.z = pos.z - qx * sw + qz * cw; }
    c.ziel = Math.max(2.4, Math.min(9, c.ziel + st.zoom * 0.6));
    if (s.brett) { brettUpdate(dt, st); kamera(dt, false); return; }
    if (s.seil) { if (s.figur) { const g = s.figur.group; g.position.copy(pos); g.rotation.set(-0.12, s.yaw, 0); if (s.figur.standbild) s.figur.standbild('Run', 0.34); if (s.schatten) s.schatten.visible = false; } kamera(dt, false); return; }   // Seilbahn (hofbau.js) führt die Figur
    let mx = s.frei ? st.move.x : 0, my = s.frei ? st.move.y : 0;
    if (s.fern) { const dx = s.fern.x - pos.x, dz = s.fern.z - pos.z, d = Math.hypot(dx, dz), k = d < 0.12 ? 0 : Math.min(1, d * 1.6), fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); my = d ? (dx * fx + dz * fz) / d * k : 0; mx = d ? (dz * fx - dx * fz) / d * k : 0; st.run = true; }   // läuft von selbst zu einem Ziel (Boden weg! zu zweit)
    if (s.sitzt) { if (Math.hypot(mx, my) > 0.3) aufstehen(); else { mx = 0; my = 0; } }
    const staerke = Math.min(1, Math.hypot(mx, my));
    const will = staerke > 0.05 ? (st.run && staerke > 0.6 ? RENNEN : GEHEN * Math.max(0.5, staerke)) : 0;
    s.tempo += (will - s.tempo) * weichZu(dt, (will > s.tempo ? 8 : 12));
    if (staerke > 0.05) {
      // Richtung relativ zur Kamera
      const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
      const dx = fx * my - fz * mx, dz = fz * my + fx * mx;
      const ziel = Math.atan2(dx, dz);
      let d = ziel - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      s.yaw += d * weichZu(dt, 12);
    }
    // Eisbahn (s.glatt): Schwung bleibt, Lenken und Bremsen dauern – man rutscht
    const aufEis = !!(s.glatt && s.glatt(pos.x, pos.z) && !s.sitzt);
    if (aufEis) {
      if (!s.eis) { eisV.x = Math.sin(s.yaw) * s.tempo; eisV.z = Math.cos(s.yaw) * s.tempo; }   // Schwung vom Laufen mitnehmen
      const zx = staerke > 0.05 ? Math.sin(s.yaw) * will * 1.15 : 0, zz = staerke > 0.05 ? Math.cos(s.yaw) * will * 1.15 : 0;
      const reib = staerke > 0.05 ? 0.9 : 0.4;   // ohne Drücken gleitet man lange aus
      eisV.x += (zx - eisV.x) * Math.min(1, dt * reib); eisV.z += (zz - eisV.z) * Math.min(1, dt * reib);
      const wx = pos.x + eisV.x * dt, wz = pos.z + eisV.z * dt, [x, z] = loese(wx, wz, pos.y);
      if (Math.abs(x - wx) > 1e-4) eisV.x *= -0.4; if (Math.abs(z - wz) > 1e-4) eisV.z *= -0.4;   // Bande: abprallen
      pos.x = x; pos.z = z; s.tempo = Math.hypot(eisV.x, eisV.z); s.eis = true;
    } else { eisV.x = eisV.z = 0; s.eis = false; }
    if (s.tempo > 0.01 && !aufEis) {
      const nx = pos.x + Math.sin(s.yaw) * s.tempo * dt, nz = pos.z + Math.cos(s.yaw) * s.tempo * dt;
      const [x, z] = loese(nx, nz, pos.y > 0.05 ? pos.y + (L.luft ? 0.2 : 0.1) : 0);   // knapp an die Kante gesprungen reicht
      const weg = Math.hypot(x - pos.x, z - pos.z); schrittWeg += weg; pos.x = x; pos.z = z;
      // gegen eine Wand gelaufen: kein Rennen auf der Stelle – Tempo folgt der echten Bewegung
      if (dt > 0) { const ist = weg / dt; if (ist < s.tempo * 0.6) s.tempo += (ist - s.tempo) * weichZu(dt, 14); }
      const schritt = s.tempo > 3.2 ? 1.25 : 0.74;
      if (schrittWeg > schritt) { schrittWeg = 0; if (s.onSchritt && s.tempo > 0.4 && !L.luft) s.onSchritt(s.tempo > 3.2); }
      // Kamera folgt langsam hinter die Laufrichtung
      if (blickPause > 1.2 && staerke > 0.05 && Math.abs(mx) < 0.9) { let d = s.yaw - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * weichZu(dt, (s.tempo > 3.2 ? 1.8 : 1.0)) * Math.min(1, s.tempo / GEHEN); }
    }
    sprungTick(dt, st);
    if (s.figur) {
      s.figur.group.position.copy(pos); s.figur.group.rotation.y = s.yaw + (s.eisDreh || 0);
      // Neigung: in die Kurve (seitlich) und beim Anlaufen/Bremsen (vor/zurück) – klein und weich
      const g = s.figur.group; if (g.rotation.order !== 'YXZ') g.rotation.order = 'YXZ';
      if (dt > 0 && yawAlt !== null && !s.sitzt) {
        let dy = s.yaw - yawAlt; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        const zz = Math.max(-0.11, Math.min(0.11, -(dy / dt) * s.tempo * 0.022));
        const xx = Math.max(-0.05, Math.min(0.07, ((s.tempo - tempoAlt) / dt) * 0.012));
        neigZ += (zz - neigZ) * weichZu(dt, 8); neigX += (xx - neigX) * weichZu(dt, 6);
      } else { neigZ = 0; neigX = 0; }
      yawAlt = s.yaw; tempoAlt = s.tempo;
      g.rotation.z = neigZ; g.rotation.x = neigX;
      if (L.salto > 0) {   // Salto um die Hüfte: weich anlaufend, ganze Drehung vorwärts
        const u = L.salto, a = (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)) * Math.PI * 2, H = 0.92; g.rotation.x = a;
        const vor = -Math.sin(a) * H; g.position.set(pos.x + Math.sin(s.yaw) * vor, pos.y + H - Math.cos(a) * H, pos.z + Math.cos(s.yaw) * vor);
      }
      if (s.schatten) { s.schatten.position.y = L.luft || pos.y > 0.02 ? s.bodenUnter(pos.x, pos.z, pos.y) - pos.y + s.schatten.userData.y0 : s.schatten.userData.y0; s.schatten.visible = !(L.salto > 0); }
      idleZeit = (s.tempo < 0.3 && !s.sitzt) ? idleZeit + dt : 0;
      const zappel = idleZeit > 8 && ((idleZeit - 8) % 14) < 2.8;   // im Stand: ab und zu umschauen
      const emo = s.emote && performance.now() < s.emoteBis;   // emoteVor: auch im Laufen (Schuss, Jubel)
      const lauf = s.sitzt ? 'Idle' : L.luft ? 'Run' : emo && s.emoteVor ? s.emote : s.eis && s.tempo > 0.4 ? 'Idle' : s.tempo > 2.9 ? 'Run' : s.tempo > 0.3 ? 'Walk' : emo ? s.emote : zappel ? 'Idle_Neutral' : 'Idle';
      if (s.figur.fahren) { const E = s.eisF = s.eisF || { art: 'eis', kraft: 0 }; const gleitet = s.eis && (s.tempo > 0.25 || s.eisDreh) && !emo && !s.sitzt; if (gleitet) { E.kraft = staerke > 0.05 && !s.eisDreh ? 1 : 0; E.eng = s.eisEng || 0; s.figur.fahren(E); s.eisAn = true; } else if (s.eisAn) { s.eisAn = false; s.figur.fahren(null); } }   // Eislaufen: gleiten und abdrücken
      if (L.luft && s.figur.standbild) s.figur.standbild('Run', L.salto > 0 ? 0.32 : L.vy > 0 ? 0.32 : 0.36);
      if (L.salto > 0.06 && L.salto < 0.9 && s.figur.fahren) { L.hockt = true; s.figur.fahren(HOCKE); } else if (L.hockt) { L.hockt = false; s.figur.fahren(null, !L.luft); }
      if (!L.luft)
      s.figur.spiele(lauf, { tempo: lauf === 'Walk' ? Math.max(0.7, Math.min(1.3, s.tempo / GEHEN)) : lauf === 'Run' ? Math.max(0.8, Math.min(1.15, s.tempo / RENNEN)) : 1 });
    }
    s.laeuft = s.tempo > 0.3;
    kamera(dt, false);
  };
  s.kamera = kamera;
  s.strahl = strahl;   // für Minispiel-Kameras (nicht durch Wände filmen)
  return s;
}
