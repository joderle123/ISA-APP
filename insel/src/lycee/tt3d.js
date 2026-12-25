// Tischtennis in 3D an der echten Platte auf dem Hof.
// Neufassung Dez. 2026 („Ping-Pong: man muss nur den richtigen Punkt erwischen, man kann nicht zielen“ und „1 gegen 1“):
// - Die Figur läuft selbst zum Ball. Du bestimmst WOHIN (Zielpunkt auf der anderen Seite: Zielfeld, auf die Platte tippen
//   oder Tasten) und WIE (Topspin oder Unterschnitt) und triffst den richtigen Moment (Ring wird klein und grün).
// - Spin wirkt: Topspin taucht ab und springt flach und schnell nach vorn. Unterschnitt trägt, bremst nach dem Aufsprung
//   und bleibt kurz und tief. Topspin gegen Unterschnitt braucht gutes Timing (sonst Netz). Schnitt gegen Topspin springt
//   hoch – das Gegenüber kann schmettern. Perfekter Topspin auf einen hohen Ball = Schmetterball.
// - Ränder anvisieren ist riskant (Streuung), lohnt sich aber: das Gegenüber muss laufen und macht mehr Fehler.
// - Zu zweit am selben Gerät: Kamera von der Seite, Blau links, Rot rechts, je ein Zielfeld und zwei Knöpfe.
// - „Hilfe“ (Standard): Ring und großzügiges Timing. „Profi“: kein Ring, engeres Timing.
// Tasten allein: Ziel W/A/S/D oder Pfeile · Topspin E/Leertaste/Enter · Schnitt Q/Shift.
// Tasten zu zweit: Blau W/A/S/D + E (Topspin) / Q (Schnitt) · Rot Pfeile + Enter/L (Topspin) / Shift rechts/K (Schnitt).
// Gezählt wird wie echt: bis 11, zwei Punkte Abstand, Aufschlag wechselt alle 2 Punkte (ab 10:10 bei jedem Punkt).
import * as THREE from 'three';
import { wucht } from './wucht.js';

const G = 9.81, BR = 0.02, TH = 0.76, HL = 1.37, HB = 0.7625, NETZ = TH + 0.1525;
const LP = -HL - 0.42, LO = HL + 0.42;   // Standlinie Seite 0 / Seite 1 (lokal: l zeigt von Seite 0 zu Seite 1)
const PROFI = 'lycee.tt.profi';
const TOP = 3.0, SCHNITT = -2.3;          // Zusatz-Schwerkraft durch den Spin (vereinfachter Magnus-Effekt)
const FARBE = ['#5ab0ff', '#ff6b6b'];
const SPURFARBE = { top: '#ffb347', schnitt: '#6ec6ff', smash: '#ff5a5a', hoch: '#fff4dc', '': '#fff4dc' };

// Aufsprung auf der Platte: der Spin verändert den Absprung (gleich in Physik und Vorhersage)
const abprall = (v, spin) => {
  v.y = -v.y * 0.86; v.x *= 0.97;
  if (spin > 0.5) { v.z *= 1.05; v.y *= 0.84; }        // Topspin: flach und schnell nach vorn
  else if (spin < -0.5) { v.z *= 0.74; v.y *= 0.9; }   // Unterschnitt: bremst, bleibt kurz
  else v.z *= 0.97;
};
const klemme = (z) => { z.s = Math.max(-1, Math.min(1, z.s)); z.t = Math.max(0, Math.min(1, z.t)); };
const k01 = (x) => Math.max(0, Math.min(1, x));

export function createTischtennis({ scene, camera, steuerung, root, audio, rr, holeGegner, vib }) {
  const h = audio.helpers;
  if (h) {
    audio.register('tt_tisch', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 1150 + Math.random() * 120, t, 0.001, 0.05, 0.05, bus); h.burst(t, 0.015, 'highpass', 3000, 1, 0.05, bus); });
    audio.register('tt_schlag', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 640 + Math.random() * 80, t, 0.001, 0.06, 0.06, bus); h.burst(t, 0.02, 'bandpass', 1900, 1.2, 0.08, bus); });
    audio.register('tt_schnitt', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 470 + Math.random() * 50, t, 0.001, 0.05, 0.05, bus); h.burst(t, 0.035, 'lowpass', 1300, 1, 0.07, bus); });
    audio.register('tt_schmetter', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.03, 'bandpass', 1400, 1, 0.16, bus); h.tone('sine', 420, t, 0.001, 0.08, 0.08, bus); });
    audio.register('tt_netz', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.08, 'lowpass', 500, 1, 0.08, bus); });
    audio.register('tt_boden', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 900, t, 0.001, 0.03, 0.04, bus); h.tone('sine', 900, t + 0.18, 0.001, 0.02, 0.04, bus); });
  }
  // ---------- Dinge in der Welt: Ball, Schatten, Spur, zwei Schläger, zwei Zielmarken ----------
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BR * 1.3, 16, 12), new THREE.MeshLambertMaterial({ color: '#fff4dc', emissive: '#3a3020' }));
  const schatten = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false }));
  schatten.rotation.x = -Math.PI / 2;
  const SPUR = 12, spurPos = new Float32Array(SPUR * 3);
  const spurGeo = new THREE.BufferGeometry(); spurGeo.setAttribute('position', new THREE.BufferAttribute(spurPos, 3));
  const spur = new THREE.Line(spurGeo, new THREE.LineBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0.55 }));
  spur.frustumCulled = false;
  const schlaeger = (farbe) => {
    const g = new THREE.Group();
    const blatt = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.012, 22), new THREE.MeshLambertMaterial({ color: farbe }));
    blatt.rotation.x = Math.PI / 2; g.add(blatt);
    const griff = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.1, 0.024), new THREE.MeshLambertMaterial({ color: '#c79a5b' }));
    griff.position.y = -0.11; g.add(griff);
    g.userData.belag = blatt.material;
    return g;
  };
  const marke = () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.08, 28), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m; };
  const rackets = [schlaeger('#c0392b'), schlaeger('#1b1b22')], marken = [marke(), marke()];
  const teile = [ball, schatten, spur, ...rackets, ...marken];

  let lauf = null;
  function spiel({ tisch, gegnerId = '', gegnerName = 'Gegner', staerke = 1, leicht = false, zuZweit = false, bis = 11, namen = ['Blau', 'Rot'] }) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (fertig) => {
      // Rahmen: Mitte der Platte, Längsachse z. Seite 0 ist das Ende, das näher an dir ist.
      const C = new THREE.Vector3(tisch.x, 0, tisch.z);
      const vonPlus = steuerung.pos.z > tisch.z;
      const F = new THREE.Vector3(0, 0, vonPlus ? -1 : 1);                    // von Seite 0 zu Seite 1
      const R = new THREE.Vector3(vonPlus ? 1 : -1, 0, 0);                   // rechte Hand von Seite 0
      const welt = (s, y, l, out = new THREE.Vector3()) => out.copy(C).addScaledVector(R, s).addScaledVector(F, l).setY(y);
      const yaw = [Math.atan2(F.x, F.z), Math.atan2(-F.x, -F.z)];
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      const gegner = await holeGegner(gegnerId);
      if (gegner) { scene.add(gegner.group); gegner.spiele('Idle'); }
      teile.forEach((t) => scene.add(t));
      rackets[0].userData.belag.color.set(zuZweit ? '#1f5fae' : '#c0392b'); rackets[1].userData.belag.color.set(zuZweit ? '#c0392b' : '#1b1b22');
      marken[0].material.color.set(zuZweit ? FARBE[0] : '#ffd166'); marken[1].material.color.set(FARBE[1]);
      steuerung.frei = false; steuerung.kameraAus = true;
      // Zwei gleich gebaute Spielende: Seite 0 (du bzw. Blau) und Seite 1 (Gegenüber bzw. Rot)
      const neu = (k) => ({ k, dir: k ? -1 : 1, basis: k ? LO : LP, hit: k ? LO - 0.3 : LP + 0.3, s: 0, l: k ? LO : LP, v: 0, zielS: 0,
        schwung: -1, smash: false, mensch: k === 0 || zuZweit, name: zuZweit ? namen[k] : (k ? gegnerName : 'Du'), p: 0,
        ziel: { s: 0, t: 0.7 }, druckZ: null, druckArt: 'top', druecke: 0, fenster: null, anflug: null, reagiert: 0, fehlS: 0, kontaktZ: -9 });
      const S = [neu(0), neu(1)];
      // Ball (lokal: x = s, y = Höhe, z = l); art = Schlagart des letzten Schlags
      const b = { p: new THREE.Vector3(), v: new THREE.Vector3(), spin: 0, art: '', aktiv: false, letzter: 0, auf: [0, 0], aufschlag: false, netz: false, perfekt: false };
      let aufschlaeger = 0, zustand = 'aufschlag', pauseT = 0, ballwechsel = 0, laengster = 0, msgT = 0, ruck = 0, stopp = 0;
      const dbg = { schlaege: [0, 0], perfekt: [0, 0], smash: [0, 0], schnitt: [0, 0], fehler: {}, gruende: {}, ballwechsel: [] };
      const level = () => Math.min(3, staerke + ballwechsel * 0.05 + Math.max(0, S[0].p - S[1].p) * 0.12);
      let hilfe = true; try { hilfe = localStorage.getItem(PROFI) !== '1'; } catch (e) { /* privat */ }
      const zeitfenster = () => (hilfe ? { frueh: -0.45, spaet: 0.2, perf: 0.085, gut: 0.2 } : { frueh: -0.3, spaet: 0.14, perf: 0.05, gut: 0.12 });
      // ---------- Anzeige ----------
      const seite = (k, t1, t2) => '<div class="ly-tt-seite s' + k + '">' +
        '<div class="ly-tt-feld' + (zuZweit ? ' quer' : '') + '" data-feld="' + k + '"><u></u><i></i><em>Ziel</em></div>' +
        '<div class="ly-tt-knoepfe"><button type="button" class="ly-tt-k top" data-k="' + k + '" data-art="top">Topspin<small>' + t1 + '</small></button>' +
        '<button type="button" class="ly-tt-k schnitt" data-k="' + k + '" data-art="schnitt">Schnitt<small>' + t2 + '</small></button></div>' +
        '<div class="ly-tt-ring" data-ring="' + k + '" hidden><i></i><b></b></div></div>';
      const hud = document.createElement('div'); hud.className = 'ly-tt hud-interactive' + (zuZweit ? ' zwei' : '');
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b data-t="n0"></b><span data-t="p0">0</span></div><div class="sb-mitte"><i>:</i></div><div class="sb-t die"><span data-t="p1">0</span><b data-t="n1"></b></div></div>' +
        '<div class="ly-tt-auf" data-t="auf"></div><div class="ly-tt-msg" data-t="msg"></div>' +
        (zuZweit
          ? '<div class="ly-tt-tipp"><span class="pc">Blau: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Ziel · <kbd>E</kbd> Topspin · <kbd>Q</kbd> Schnitt — Rot: Pfeile Ziel · <kbd>Enter</kbd> Topspin · <kbd>Shift</kbd> Schnitt</span><span class="touch">Jede Seite: Ziel im Feld tippen, dann Topspin oder Schnitt, wenn der Ring grün ist</span></div>' +
            seite(0, 'E', 'Q') + seite(1, 'Enter', 'Shift')
          : '<div class="ly-tt-tipp"><span class="pc">Ziel: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> oder Pfeile · <kbd>E</kbd> Topspin · <kbd>Q</kbd> Schnitt – im richtigen Moment</span><span class="touch">Ziel ins Feld oder auf die Platte tippen · Topspin oder Schnitt, wenn der Ring grün ist</span><span class="regel">Gegen Schnitt: Topspin nur mit gutem Timing · hoher Ball + Topspin = Schmetterball</span></div>' +
            seite(0, 'E', 'Q')) +
        '<button type="button" class="ly-tt-hilfe" data-t="hilfe"></button>' +
        '<button type="button" class="ly-tt-weg" data-t="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('ly-ttmodus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]');
      $('n0').textContent = S[0].name; $('n1').textContent = S[1].name;
      const ringe = [hud.querySelector('[data-ring="0"]'), hud.querySelector('[data-ring="1"]')];
      const felder = [hud.querySelector('[data-feld="0"]'), hud.querySelector('[data-feld="1"]')];
      const hilfeText = () => { $('hilfe').textContent = hilfe ? 'Hilfe: an' : 'Profi'; hud.classList.toggle('profi', !hilfe); };
      hilfeText();
      $('hilfe').onclick = (e) => { e.stopPropagation(); hilfe = !hilfe; try { localStorage.setItem(PROFI, hilfe ? '0' : '1'); } catch (x) { /* privat */ } hilfeText(); };
      const aufText = () => (zuZweit ? 'Aufschlag: ' + S[aufschlaeger].name : aufschlaeger === 0 ? 'Dein Aufschlag' : S[1].name + ' schlägt auf');
      const tafel = () => { $('p0').textContent = S[0].p; $('p1').textContent = S[1].p; $('auf').textContent = aufText() + (ballwechsel > 2 ? ' · Ballwechsel ' + ballwechsel : ''); };
      const msg = (t, farbe = '#fff', sek = 1.4) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      // ---------- Zielen: Bildschirmrichtungen → Zielpunkt (s quer, t Tiefe 0 = am Netz … 1 = Grundlinie) ----------
      // Allein (Kamera hinter dir): rechts = rechts, oben = tief. Zu zweit (Kamera von der Seite): rechts = Richtung Rot, oben = weg von der Kamera.
      const zielBewegen = (k, dx, dy) => { const z = S[k].ziel; if (zuZweit) { z.t += dx * (k === 0 ? 1 : -1); z.s -= dy; } else { z.s += dx; z.t += dy; } klemme(z); };
      const zielSetzen = (k, u, w) => { const z = S[k].ziel; if (zuZweit) { z.t = k === 0 ? u : 1 - u; z.s = 1 - 2 * w; } else { z.s = 2 * u - 1; z.t = w; } klemme(z); };
      const zielAnzeige = (k) => { const z = S[k].ziel; return zuZweit ? { u: k === 0 ? z.t : 1 - z.t, w: (1 - z.s) / 2 } : { u: (z.s + 1) / 2, w: z.t }; };
      const zielPunkt = (k) => { const z = S[k].ziel; return { sZ: z.s * (HB - 0.08), lZ: S[k].dir * (0.25 + z.t * (HL - 0.37)) }; };
      // ---------- Eingabe ----------
      const tasten = new Set();
      const KEYS = zuZweit
        ? [{ top: ['KeyE', 'Space'], cut: ['KeyQ'], l: ['KeyA'], r: ['KeyD'], o: ['KeyW'], u: ['KeyS'] },
          { top: ['Enter', 'KeyL', 'NumpadEnter'], cut: ['ShiftRight', 'KeyK', 'Numpad0'], l: ['ArrowLeft'], r: ['ArrowRight'], o: ['ArrowUp'], u: ['ArrowDown'] }]
        : [{ top: ['KeyE', 'Space', 'Enter', 'KeyJ'], cut: ['KeyQ', 'ShiftLeft', 'ShiftRight', 'KeyK'], l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], o: ['KeyW', 'ArrowUp'], u: ['KeyS', 'ArrowDown'] }];
      let zeit = 0;   // Spielzeit (läuft mit dt, auch verlangsamt)
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });
      const blitz = (k, art) => { const el = hud.querySelector('[data-k="' + k + '"][data-art="' + art + '"]'); if (!el) return; el.classList.remove('an'); void el.offsetWidth; el.classList.add('an'); };
      const druck = (k, art) => {
        const X = S[k]; if (!lauf || !X || !X.mensch) return;
        blitz(k, art);
        if (zustand === 'aufschlag' && aufschlaeger === k) { if (pauseT <= 0) aufschlag(k, art); return; }
        if (zustand !== 'spiel') return;
        X.druckZ = zeit; X.druckArt = art; X.druecke++;
      };
      const runter = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); ende(); return; }
        for (let k = 0; k < KEYS.length; k++) {
          const B = KEYS[k], top = B.top.includes(e.code);
          if (top || B.cut.includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) druck(k, top ? 'top' : 'schnitt'); return; }
        }
        if (e.code.indexOf('Arrow') === 0) e.preventDefault();
        tasten.add(e.code); e.stopPropagation();
      };
      const hoch = (e) => { tasten.delete(e.code); };
      document.addEventListener('keydown', runter, true); document.addEventListener('keyup', hoch, true);
      hud.querySelectorAll('[data-art]').forEach((el) => {
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); druck(+el.dataset.k, el.dataset.art); });
      });
      felder.forEach((el, k) => {
        if (!el) return;
        const setze = (e) => { const r = el.getBoundingClientRect(); zielSetzen(k, k01((e.clientX - r.left) / r.width), k01(1 - (e.clientY - r.top) / r.height)); };
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } setze(e); });
        el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) setze(e); });
      });
      // Allein: direkt auf die andere Plattenhälfte tippen (oder ziehen) = Ziel setzen
      const _ray = new THREE.Raycaster(), _ndc = new THREE.Vector2(), _ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TH), _treff = new THREE.Vector3();
      let plattenZug = null;
      const plattenZiel = (e) => {
        const r = hud.getBoundingClientRect();
        _ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        _ray.setFromCamera(_ndc, camera);
        if (!_ray.ray.intersectPlane(_ebene, _treff)) return;
        _treff.sub(C); const s = _treff.dot(R), l = _treff.dot(F);
        if (l < 0.02 || l > HL + 0.35 || Math.abs(s) > HB + 0.35) return;
        const z = S[0].ziel; z.s = s / (HB - 0.08); z.t = (l - 0.25) / (HL - 0.37); klemme(z);
      };
      hud.addEventListener('pointerdown', (e) => { if (e.target !== hud || zuZweit) return; e.preventDefault(); plattenZug = e.pointerId; try { hud.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } plattenZiel(e); });
      hud.addEventListener('pointermove', (e) => { if (plattenZug === e.pointerId) plattenZiel(e); });
      const zugEnde = (e) => { if (plattenZug === e.pointerId) plattenZug = null; };
      hud.addEventListener('pointerup', zugEnde); hud.addEventListener('pointercancel', zugEnde);
      $('weg').onclick = () => ende();

      // ---------- Flugbahnen ----------
      // Geschwindigkeit, damit der Ball nach T Sekunden bei (sZ, yZ, lZ) ist; dazu die Höhe über dem Netz
      const plane = (p, sZ, lZ, T, g, yZ = TH + BR) => {   // g = gesamte Schwerkraft (G + Spin)
        const v = new THREE.Vector3((sZ - p.x) / T, 0, (lZ - p.z) / T);
        v.y = (yZ - p.y + 0.5 * g * T * T) / T;
        const tn = v.z !== 0 ? (0 - p.z) / v.z : -1;
        const yn = tn > 0 && tn < T ? p.y + v.y * tn - 0.5 * g * tn * tn : 9;
        return { v, frei: yn - NETZ };
      };
      // Aufschlag wie echt: erst auf die eigene Seite, dann auf die andere. Rückwärts gerechnet vom Ziel über den ersten Aufsprung.
      const _b1 = new THREE.Vector3();
      const aufschlagBahn = (k, p, sZ, lZ, spin) => {
        const X = S[k], g1 = G + spin, g2 = G + spin * 0.4, l1 = -X.dir * 0.72;
        const fy = spin > 0.5 ? 0.84 : spin < -0.5 ? 0.9 : 1, fz = spin > 0.5 ? 1.05 : spin < -0.5 ? 0.74 : 0.97;
        for (let T2 = 0.3; T2 < 1.25; T2 += 0.03) {
          let s1 = Math.max(-HB + 0.1, Math.min(HB - 0.1, (p.x + sZ) / 2));
          for (let it = 0; it < 2; it++) {
            const r = plane(_b1.set(s1, TH + BR, l1), sZ, lZ, T2, g2);
            if (r.frei < 0.05) break;
            const v1 = new THREE.Vector3(r.v.x / 0.97, -r.v.y / (0.86 * fy), r.v.z / fz);
            const T1 = (l1 - p.z) / v1.z;
            if (!(T1 > 0.05)) break;
            if (it === 0) { s1 = Math.max(-HB + 0.1, Math.min(HB - 0.1, p.x + v1.x * T1)); continue; }
            const v0y = v1.y + g1 * T1, y0 = TH + BR - v0y * T1 + 0.5 * g1 * T1 * T1;
            if (y0 < TH + 0.06 || y0 > TH + 0.7) break;
            return { v: new THREE.Vector3(v1.x, v0y, v1.z), y0, x0: s1 - v1.x * T1 };
          }
        }
        return null;
      };
      const aufschlag = (k, art) => {
        const X = S[k], O = S[1 - k];
        let sZ, lZ;
        if (X.mensch) { const z = zielPunkt(k); sZ = z.sZ + (Math.random() - 0.5) * 0.06; lZ = z.lZ; }
        else { sZ = (Math.random() - 0.5) * 2 * (HB - 0.15); lZ = X.dir * (0.45 + Math.random() * 0.75); }
        if (Math.abs(lZ) < 0.45) lZ = X.dir * 0.45;   // ganz kurz am Netz geht beim Aufschlag nicht sicher
        const spin = art === 'schnitt' ? SCHNITT : TOP * 0.7;
        b.p.set(X.s + X.dir * 0.25, TH + 0.3, X.basis + X.dir * 0.42);
        const bahn = aufschlagBahn(k, b.p, sZ, lZ, spin);
        if (bahn) { b.p.y = bahn.y0; b.v.copy(bahn.v); } else b.v.set((sZ - b.p.x) * 0.35, -1.0, X.dir * 3.6);
        b.spin = spin; b.art = art; b.perfekt = false; b.letzter = k; b.aufschlag = true; b.auf[0] = b.auf[1] = 0; b.netz = false;
        zustand = 'spiel'; b.aktiv = true;
        X.schwung = 0.3; X.kontaktZ = zeit; X.smash = false; X.fenster = null; X.druckZ = null; X.druecke = 0;
        O.fenster = null; O.druckZ = null; O.druecke = 0; O.reagiert = 0; O.fehlS = 0;
        audio.play(art === 'schnitt' ? 'tt_schnitt' : 'tt_schlag');
      };
      // Ein Schlag: typ top | schnitt | smash | hoch; fehler netz | lang | seite | null
      const schiesse = (k, typ, sZ, lZ, gut, fehler, tempo = 1) => {
        const X = S[k], O = S[1 - k], p = b.p;
        const g = typ === 'top' ? TOP + (gut === 2 ? 0.8 : 0) : typ === 'schnitt' ? SCHNITT : typ === 'smash' ? 0.6 : 0;
        const T0 = (typ === 'top' ? 0.47 - gut * 0.03 : typ === 'schnitt' ? 0.64 : typ === 'smash' ? 0.25 : 1.0) * (typ === 'hoch' ? 1 : tempo);
        if (fehler === 'netz') { b.v.copy(plane(p, sZ * 0.5, X.dir * 0.02, Math.max(0.12, Math.abs(p.z) / 5), G + g, NETZ - 0.07).v); }
        else {
          if (fehler === 'lang') lZ = X.dir * (HL + 0.12 + Math.random() * 0.35);
          if (fehler === 'seite') sZ = (sZ >= 0 ? 1 : -1) * (HB + 0.1 + Math.random() * 0.25);
          if (typ === 'hoch') b.v.copy(plane(p, sZ * 0.6, X.dir * HL * (0.45 + Math.random() * 0.3), T0 + Math.random() * 0.15, G).v);
          else {
            let best = null;
            for (let T = T0; T < 1.3; T += 0.025) { const r = plane(p, sZ, lZ, T, G + g); if (r.frei > 0.035) { best = r; break; } if (!best || r.frei > best.frei) best = r; }
            b.v.copy(best.v);
          }
        }
        b.spin = g; b.art = typ; b.perfekt = gut === 2; b.letzter = k; b.auf[0] = b.auf[1] = 0; b.aufschlag = false; b.netz = false;
        X.fenster = null; X.druckZ = null; X.druecke = 0; X.kontaktZ = zeit; if (X.schwung < 0 || X.schwung > 0.7) X.schwung = 0.5; X.smash = typ === 'smash';
        O.fenster = null; O.druckZ = null; O.druecke = 0; O.reagiert = 0; O.fehlS = (Math.random() - 0.5) * 0.3 / level();
        ballwechsel++; tafel();
        dbg.schlaege[k]++; if (gut === 2) dbg.perfekt[k]++; if (typ === 'smash') dbg.smash[k]++; if (typ === 'schnitt') dbg.schnitt[k]++; if (fehler) dbg.fehler[fehler] = (dbg.fehler[fehler] || 0) + 1;
        audio.play(typ === 'smash' ? 'tt_schmetter' : typ === 'schnitt' ? 'tt_schnitt' : 'tt_schlag');
        wucht.treffer(b.p, typ === 'smash' ? 0.8 : gut === 2 ? 0.45 : 0.2, { farbe: typ === 'smash' ? '#ffb347' : gut === 2 ? '#7CFC9A' : '#ffffff', mass: 0.4, n: typ === 'smash' ? 14 : 6, stopp: 0, ton: typ === 'smash' });
        if (X.mensch) { ruck = typ === 'smash' ? 1 : 0.4; stopp = typ === 'smash' ? 0.07 : 0.035; vib && vib(typ === 'smash' ? 22 : 10); }
      };
      // Mensch: Güte aus dem Moment des Drückens (d = Druck minus Treffmoment), Ziel und Spin aus der Wahl
      const menschSchlag = (k, d) => {
        const X = S[k], art = X.druckArt, W = zeitfenster(), ein = b.art, hoch = b.p.y > TH + 0.3;
        const eng = (b.perfekt ? 0.75 : 1) * (Math.hypot(b.v.x, b.v.z) > 6 ? 0.85 : 1);   // unter Druck (schneller, perfekter Ball) wird das Fenster enger
        let gut = Math.abs(d) < W.perf * eng ? 2 : Math.abs(d) < W.gut * eng ? 1 : 0;
        if (X.druecke >= 3) gut = 0; else if (X.druecke === 2 && gut === 2) gut = 1;   // Hämmern zählt nicht
        const z = zielPunkt(k), streu = [0.24, 0.1, 0.035][gut];
        let sZ = z.sZ + (gut < 2 ? d * 1.1 : 0) + (Math.random() - 0.5) * 2 * streu;
        let lZ = z.lZ + (Math.random() - 0.5) * 2 * streu * 0.8 * X.dir;
        let typ = art === 'top' && gut === 2 && hoch ? 'smash' : art, fehler = null, text = null, farbe = '#ffd166';
        if (art === 'top' && ein === 'schnitt' && gut < 2 && Math.random() < (gut === 1 ? 0.3 : 0.6)) { fehler = 'netz'; text = 'Gegen Schnitt: Topspin braucht perfektes Timing'; }
        else if (art === 'schnitt' && (ein === 'top' || ein === 'smash') && gut < 2) { typ = 'hoch'; text = 'Schnitt gegen Topspin: Ball springt hoch'; }
        else if (ein === 'smash' && gut < 2 && Math.random() < 0.5) { typ = 'hoch'; text = 'Abgewehrt – hoch zurück'; farbe = '#cfe8ff'; }
        else if (gut === 0 && Math.random() < (hilfe ? 0.18 : 0.3)) fehler = Math.random() < 0.5 ? 'netz' : 'lang';
        schiesse(k, typ, sZ, lZ, gut, fehler, hilfe ? 1.12 : 1);
        if (!text) {
          if (typ === 'smash') { text = 'SCHMETTERBALL!'; farbe = '#7CFC9A'; }
          else if (gut === 2) { text = art === 'top' && ein === 'schnitt' ? 'Topspin gegen Schnitt – stark!' : 'Perfekt getroffen'; farbe = '#7CFC9A'; }
          else if (gut === 0) text = d < 0 ? 'Zu früh' : 'Zu spät';
          else { text = 'Gut'; farbe = '#cfe8ff'; }
        }
        if (zuZweit && text !== 'Gut') text = X.name + ': ' + text;
        msg(text, zuZweit && farbe === '#cfe8ff' ? FARBE[k] : farbe, text.length > 16 ? 1.4 : 0.8);
      };
      // Computer: Fehler werden wahrscheinlicher bei schnellen Bällen, weiten Wegen, Rändern, kurzen Bällen und Schmetterbällen
      const kiSchlag = (k) => {
        const X = S[k], O = S[1 - k], L = level(), ein = b.art, hoch = b.p.y > TH + 0.3;
        const tempo = Math.hypot(b.v.x, b.v.z), weg = Math.abs(b.p.x - (X.s + X.dir * 0.22));
        let f = (hilfe ? 0.05 : 0.035) + Math.max(0, tempo - 5) * 0.05 + Math.max(0, weg - 0.3) * 0.3 - (L - 1) * 0.04;
        if (ein === 'smash') f += 0.5;
        if (b.perfekt) f += Math.abs(b.p.x) > HB * 0.6 ? 0.17 : 0.07;   // perfekter Ball an den Rand: oft ein Punkt
        if (Math.abs(b.p.x) > HB * 0.75) f += 0.05;
        if (Math.abs(b.p.z) < HL * 0.75) f += 0.05;   // kurzer Ball: muss über die Platte greifen
        let typ = hoch && Math.random() < 0.35 + L * 0.15 ? 'smash'
          : ein === 'schnitt' && b.p.y < TH + 0.2 ? (Math.random() < 0.55 ? 'schnitt' : 'top') : (Math.random() < 0.8 ? 'top' : 'schnitt');
        if (typ === 'top' && ein === 'schnitt') f += 0.06;
        if (typ === 'schnitt' && (ein === 'top' || ein === 'smash') && Math.random() < 0.55 - L * 0.12) typ = 'hoch';
        if (ein === 'smash' && Math.random() < 0.5) typ = 'hoch';
        f = Math.max(0.03, Math.min(0.8, f));
        const gut = Math.random() < 0.25 + L * 0.12 ? 2 : 1, streu = gut === 2 ? 0.04 : 0.1;
        // Ziel: oft weg vom Gegenüber, sonst irgendwo; Tiefe nach Schlagart
        const sF = Math.random() < 0.3 + L * 0.15 ? -Math.sign(O.s || (Math.random() - 0.5)) * (0.35 + Math.random() * 0.55) : (Math.random() - 0.5) * 1.6;
        const tF = typ === 'schnitt' ? 0.15 + Math.random() * 0.5 : typ === 'smash' ? 0.4 + Math.random() * 0.5 : 0.5 + Math.random() * 0.45;
        const sZ = sF * (HB - 0.08) + (Math.random() - 0.5) * 2 * streu, lZ = X.dir * (0.25 + tF * (HL - 0.37)) + (Math.random() - 0.5) * streu * 1.6;
        const fehler = Math.random() < f ? (Math.random() < 0.45 ? 'netz' : Math.random() < 0.64 ? 'lang' : 'seite') : null;
        schiesse(k, typ, sZ, lZ, gut, fehler, typ === 'smash' ? 1.1 : (hilfe ? 1.2 : 1.08) - (L - 1) * 0.08);
        if (typ === 'smash' && !fehler) msg(X.name + ' schmettert!', '#ff8a7a', 0.8);
      };
      const punkt = (k, grund) => {
        if (zustand !== 'spiel') return;
        zustand = 'punkt'; pauseT = 1.5; b.aktiv = false;
        S.forEach((X) => { X.fenster = null; X.druckZ = null; X.anflug = null; X.druecke = 0; });
        S[k].p++; dbg.gruende[grund] = (dbg.gruende[grund] || 0) + 1; dbg.ballwechsel.push(ballwechsel);
        laengster = Math.max(laengster, ballwechsel);
        const pa = S[0].p, pc = S[1].p, mball = Math.max(pa, pc) >= bis - 1 && Math.abs(pa - pc) === 1 && !((pa >= bis || pc >= bis) && Math.abs(pa - pc) >= 2);
        msg((ballwechsel >= 8 ? '🔥 ' + ballwechsel + ' Schläge! ' : '') + grund + (zuZweit ? ' – Punkt für ' + S[k].name : k === 0 ? ' – Punkt für dich' : ' – Punkt für ' + S[1].name) + (mball ? ' · Matchball!' : pa === pc && pa >= bis - 1 ? ' · Verlängerung!' : ''), zuZweit ? FARBE[k] : k === 0 ? '#7CFC9A' : '#ffd166', mball ? 2 : 1.5);
        if (ballwechsel >= 8 && vib) vib([15, 25, 15]);
        ballwechsel = 0;
        const a = S[0].p, c = S[1].p;
        if ((a + c) % 2 === 0 || (a >= bis - 1 && c >= bis - 1)) aufschlaeger = 1 - aufschlaeger;
        tafel();
        if ((a >= bis || c >= bis) && Math.abs(a - c) >= 2) {
          zustand = 'ende'; const w = a > c ? 0 : 1;
          nach(0.9, () => { msg(zuZweit ? S[w].name + ' gewinnt ' + Math.max(a, c) + ':' + Math.min(a, c) : w === 0 ? 'Gewonnen! 🏓 ' + a + ':' + c : S[1].name + ' gewinnt ' + c + ':' + a, '#f2b134', 2.5); });
          nach(3.4, ende);
        }
      };
      // ---------- Ein Physik-Schritt ----------
      const schritt = (dt) => {
        const p = b.p, v = b.v, vorZ = p.z, vorY = p.y;
        v.y -= (G + b.spin) * dt; v.multiplyScalar(1 - 0.06 * dt);
        p.addScaledVector(v, dt);
        // Netz
        if ((vorZ < 0) !== (p.z < 0) && p.y < NETZ + BR && Math.abs(p.x) < HB + 0.15) {
          if (p.y > NETZ - 0.02 && Math.abs(v.z) < 4.5) { v.y = Math.abs(v.y) * 0.3 + 0.4; v.z *= 0.35; audio.play('tt_netz'); }   // Netzkante: tropft rüber
          else { v.z *= -0.15; v.x *= 0.3; p.z = vorZ; audio.play('tt_netz'); if (!b.netz) { b.netz = true; const r = 1 - b.letzter; nach(0.45, () => punkt(r, 'Netz')); } return; }
        }
        // Platte
        if (vorY >= TH + BR && p.y < TH + BR && Math.abs(p.x) <= HB && Math.abs(p.z) <= HL && v.y < 0) {
          p.y = TH + BR; abprall(v, b.spin); b.spin *= 0.4;
          audio.play('tt_tisch'); wucht.treffer(b.p, 0.12, { farbe: '#d8ecff', mass: 0.35, boden: true, n: 0, stern: false }); ruck = steuerung.wenigBewegung ? 0 : Math.max(ruck, 0.15);
          const k = p.z < 0 ? 0 : 1, l = b.letzter, r = 1 - l;
          b.auf[k]++;
          if (b.netz) { /* schon im Netz: der Punkt ist vergeben */ }
          else if (b.aufschlag) { if (k === l) { if (b.auf[k] > 1) punkt(r, 'Zweimal aufgesprungen'); } else b.aufschlag = false; }
          else if (k === l) punkt(r, 'Eigene Seite');
          if (!b.netz && !b.aufschlag && k === r && b.auf[k] >= 2) punkt(l, S[r].mensch ? 'Nicht erreicht' : S[r].name + ' kommt nicht hin');
        }
        // Boden
        if (p.y < BR) {
          p.y = BR; v.y = -v.y * 0.5; v.multiplyScalar(0.7); audio.play('tt_boden');
          if (zustand === 'spiel' && !b.netz) {
            const l = b.letzter, r = 1 - l;
            if (b.auf[r] > 0) punkt(l, S[r].mensch ? 'Verpasst' : S[r].name + ' verpasst');
            else punkt(r, b.aufschlag ? 'Aufschlag daneben' : 'Aus');
          }
        }
      };
      // Treffmoment für X: Ball ist auf X' Seite aufgesprungen, kommt auf X zu und erreicht die Schlagebene
      // (knapp hinter der Grundlinie) – oder fällt schon vorher tief (kurzer Ball, X greift über die Platte).
      const amKontakt = (X, p, v, auf) => auf >= 1 && v.z * X.dir < 0 && ((X.dir > 0 ? p.z <= X.hit : p.z >= X.hit) || (v.y < 0 && p.y < TH + 0.16));
      const _vp = new THREE.Vector3(), _vv = new THREE.Vector3();
      const vorhersage = (X) => {
        _vp.copy(b.p); _vv.copy(b.v); let spin = b.spin, auf = b.auf[X.k], t = 0;
        for (let i = 0; i < 360; i++) {
          const d = 0.005, vorY = _vp.y;
          _vv.y -= (G + spin) * d; _vv.multiplyScalar(1 - 0.06 * d); _vp.addScaledVector(_vv, d); t += d;
          if (vorY >= TH + BR && _vp.y < TH + BR && Math.abs(_vp.x) <= HB && Math.abs(_vp.z) <= HL && _vv.y < 0) {
            _vp.y = TH + BR; abprall(_vv, spin); spin *= 0.4;
            if ((_vp.z < 0 ? 0 : 1) === X.k && ++auf > 1) return null;
          }
          if (amKontakt(X, _vp, _vv, auf)) return { x: _vp.x, y: _vp.y, z: _vp.z, t };
          if (_vp.y < 0) return null;
        }
        return null;
      };
      // ---------- Schläger am Körper ----------
      const schlaegerLokal = (X, u, out) => {
        // u: 0 (hinten) .. 1 (vorn) – Bogen von hinten-außen nach vorn-innen, Vorhand (rechts) oder Rückhand (links)
        // Rückhand nah am Körper, sonst reicht der rechte Arm nicht hin; die Seite wechselt weich, im Warten liegt der Schläger rechts vorn
        const vorhand = !b.aktiv || (X.dir > 0 ? b.p.x >= X.s - 0.05 : b.p.x <= X.s + 0.05);
        X.seite = X.seite === undefined ? 1 : X.seite + ((vorhand ? 1 : -0.35) - X.seite) * 0.22;
        return out.set(X.s + X.seite * X.dir * (0.42 - u * 0.2), TH + 0.18 + Math.sin(u * Math.PI) * 0.08 + (X.smash ? 0.25 * (1 - u) : 0), X.l + X.dir * (0.12 + u * 0.55));
      };
      // ---------- Kamera: allein hinter dir, zu zweit von der Seite ----------
      const _hd = new THREE.Vector3();
      const _c = new THREE.Vector3(), _z = new THREE.Vector3();
      const kamera = (dt) => {
        if (zuZweit) {
          const hf = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
          const D = Math.min(7, Math.max(2.6, 2.5 / Math.tan(hf)));
          welt(D, 1.0 + D * 0.4, 0, _c); welt(0, TH - 0.3, 0, _z);
        } else {
          welt(S[0].s * 0.5 - 0.3, 2.45, S[0].l - 1.35, _c);   // hoch und leicht links: die eigene Figur verdeckt die Platte nicht
          welt(S[0].s * 0.2, TH - 0.1, 0.45, _z);
        }
        if (steuerung.wenigBewegung) ruck = 0;
        if (ruck > 0) { _c.x += (Math.random() - 0.5) * ruck * 0.025; _c.y += (Math.random() - 0.5) * ruck * 0.025; ruck = Math.max(0, ruck - dt * 5); }
        camera.position.lerp(_c, Math.min(1, dt * 6));
        camera.lookAt(_z);
        rr.setDof(0.25, camera.position.distanceTo(_z) + 0.6);
      };
      const ende = () => {
        if (!lauf) return;
        lauf = null;
        document.removeEventListener('keydown', runter, true); document.removeEventListener('keyup', hoch, true);
        hud.remove(); root.classList.remove('ly-ttmodus');
        teile.forEach((t) => scene.remove(t));
        if (gegner) { scene.remove(gegner.group); gegner.hand.R.w = 0; }
        if (steuerung.figur) { steuerung.figur.hand.R.w = 0; steuerung.figur.lehnen(0); }
        steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0); rr.setDof(0);
        laengster = Math.max(laengster, ballwechsel);
        fertig({ ich: S[0].p, er: S[1].p, sieg: !zuZweit && S[0].p > S[1].p && S[0].p >= 11, laengster, zuZweit, st: { schlaege: dbg.schlaege[0], perfekt: dbg.perfekt[0], smash: dbg.smash[0], schnitt: dbg.schnitt[0] } });
      };
      tafel();
      msg(zuZweit ? namen[0] + ' schlägt auf: Ziel wählen, dann Topspin oder Schnitt' : 'Dein Aufschlag: Ziel wählen, dann Topspin oder Schnitt', '#fff', 2.6);
      // ---------- Jedes Bild ----------
      const _q = new THREE.Quaternion(), _sl = new THREE.Vector3(), _w = new THREE.Vector3();
      const figuren = () => [steuerung.figur, gegner];
      lauf = {
        tick: (dt) => {
          if (leicht) dt *= 0.78;   // „Minispiele leichter“: alles etwas langsamer
          zeit += dt;
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          const W = zeitfenster(), L = level();
          // Zielen mit Tasten
          for (let k = 0; k < KEYS.length; k++) {
            const B = KEYS[k], hat = (liste) => liste.some((c) => tasten.has(c));
            const dx = (hat(B.r) ? 1 : 0) - (hat(B.l) ? 1 : 0), dy = (hat(B.o) ? 1 : 0) - (hat(B.u) ? 1 : 0);
            if (dx || dy) zielBewegen(k, dx * dt * 1.8, dy * dt * 1.8);
          }
          // Anflug: wohin und wann kommt der Ball zum Treffmoment?
          for (const X of S) {
            const kommt = zustand === 'spiel' && b.aktiv && b.letzter !== X.k && !b.netz;
            X.anflug = kommt && X.fenster == null ? vorhersage(X) : null;
            if (kommt) X.reagiert += dt; else X.reagiert = 0;
          }
          // Ring: wird kleiner bis zum richtigen Moment; Farbe und Wort zeigen, was kommt
          for (const X of S) {
            const el = ringe[X.k]; if (!el) continue;
            const rest = X.anflug ? X.anflug.t : X.fenster > 0 ? -(zeit - X.fenster) : null;
            el.hidden = !hilfe || rest == null || rest > 1.4;
            if (!el.hidden) {
              el.style.setProperty('--s', String(Math.max(0, rest) * 1.5 + 1));
              el.classList.toggle('jetzt', Math.abs(rest) < W.perf + 0.02);
              const hochAn = X.anflug && X.anflug.y > TH + 0.3, art = hochAn ? 'hoch' : b.art || 'top';
              if (el.dataset.art !== art) { el.dataset.art = art; el.className = 'ly-tt-ring ' + art + (el.classList.contains('jetzt') ? ' jetzt' : ''); el.querySelector('b').textContent = hochAn ? 'Hoch – Topspin!' : art === 'schnitt' ? 'Schnitt' : art === 'smash' ? 'Schmetterball' : 'Topspin'; }
            }
          }
          if (stopp > 0) { stopp -= dt; kamera(dt); return; }   // winzige Pause beim Treffer
          // Laufen: zum Treffpunkt (Ball auf die Vorhand), bei kurzen Bällen näher an die Platte; sonst zurück zur Mitte
          for (const X of S) {
            const reaktion = X.mensch ? 0 : Math.max(0.1, 0.22 - L * 0.03);
            if (X.anflug && X.reagiert > reaktion) X.zielS = Math.max(-1.3, Math.min(1.3, X.anflug.x - X.dir * 0.22 + (X.mensch ? 0 : X.fehlS)));
            else if (!X.anflug && X.fenster == null && (zustand !== 'spiel' || b.letzter === X.k)) X.zielS *= 1 - Math.min(1, dt * 0.8);
            const vmax = X.mensch ? (hilfe ? 3.0 : 2.6) : 1.9 + L * 0.35;
            X.v += (Math.max(-vmax, Math.min(vmax, (X.zielS - X.s) * 6)) - X.v) * Math.min(1, dt * 10);
            X.s = Math.max(-1.3, Math.min(1.3, X.s + X.v * dt));
            const wunschL = X.anflug ? (X.dir > 0 ? Math.max(LP - 0.3, Math.min(-HL - 0.22, X.anflug.z - 0.45)) : Math.min(LO + 0.3, Math.max(HL + 0.22, X.anflug.z + 0.45))) : X.basis;
            X.l += Math.max(-2.5 * dt, Math.min(2.5 * dt, wunschL - X.l));
            if (X.schwung < 0 && X.anflug && X.anflug.t < 0.12 && (!X.mensch || (X.druckZ != null && zeit - X.druckZ < 0.7))) X.schwung = 0;
          }
          const pw = welt(S[0].s, 0, S[0].l, _w); steuerung.pos.x = pw.x; steuerung.pos.z = pw.z; steuerung.yaw = yaw[0];
          if (gegner) { const ge = welt(S[1].s, 0, S[1].l, _w); gegner.group.position.set(ge.x, 0, ge.z); gegner.group.rotation.y = yaw[1]; gegner.update(dt); }
          // Zustände
          if (zustand === 'punkt') {
            pauseT -= dt;
            if (pauseT <= 0) { zustand = 'aufschlag'; b.netz = false; if (S[aufschlaeger].mensch) msg(aufText(), zuZweit ? FARBE[aufschlaeger] : '#fff', 1); }
          }
          if (zustand === 'aufschlag') {
            b.aktiv = false; const X = S[aufschlaeger];
            b.p.set(X.s + X.dir * 0.22, TH + 0.25 + (X.mensch ? Math.sin(performance.now() / 300) * 0.04 : 0), X.basis + X.dir * 0.4);
            if (!X.mensch) { pauseT -= dt; if (pauseT < -1.1) { pauseT = 0; aufschlag(X.k, Math.random() < 0.4 ? 'schnitt' : 'top'); } }
          }
          // Physik in kleinen Schritten; Treffmoment für beide Seiten prüfen
          const n = Math.max(4, Math.ceil(dt / 0.004));
          for (let i = 0; i < n; i++) {
            const d2 = dt / n;
            for (const X of S) if (X.schwung >= 0) X.schwung += d2 / 0.22;
            if (!b.aktiv) continue;
            schritt(d2);
            if (zustand !== 'spiel' || b.aufschlag || b.netz) continue;
            const X = S[1 - b.letzter];
            if (b.auf[X.k] !== 1 || X.fenster === -1 || !amKontakt(X, b.p, b.v, 1)) continue;
            if (X.fenster == null) X.fenster = zeit;
            const weit = Math.abs(b.p.x - (X.s + X.dir * 0.22)) > 0.85;
            if (!X.mensch) { if (weit) X.fenster = -1; else kiSchlag(X.k); continue; }
            const d = X.druckZ != null ? X.druckZ - X.fenster : null;
            if (d != null && d > W.frueh && d < W.spaet && !weit) menschSchlag(X.k, d);
            else if (zeit - X.fenster > W.spaet || weit) {
              X.fenster = -1;
              const wer = zuZweit ? X.name + ': ' : '';
              msg(wer + (weit ? 'Zu weit weg' : X.druckZ != null && X.druckZ < X.fenster + W.frueh ? 'Zu früh gedrückt' : 'Verpasst – drück, wenn der Ring klein ist'), '#ffd166', 1.2);
            }
          }
          for (const X of S) if (X.schwung > 1.25) X.schwung = -1;
          // Darstellung: Ball, Schatten, Spur (Farbe = Spin)
          welt(b.p.x, b.p.y, b.p.z, ball.position);
          const ueber = Math.abs(b.p.x) <= HB && Math.abs(b.p.z) <= HL;
          welt(b.p.x, ueber ? TH + 0.003 : 0.01, b.p.z, schatten.position);
          const hoehe = Math.max(0, b.p.y - (ueber ? TH : 0)); schatten.scale.setScalar(1 + hoehe * 1.2); schatten.material.opacity = Math.max(0.08, 0.38 - hoehe * 0.35);
          spurPos.copyWithin(3, 0, (SPUR - 1) * 3); spurPos[0] = ball.position.x; spurPos[1] = ball.position.y; spurPos[2] = ball.position.z; spurGeo.attributes.position.needsUpdate = true;
          spur.visible = b.aktiv && Math.hypot(b.v.x, b.v.z) > 3; spur.material.color.set(SPURFARBE[b.art] || '#fff4dc');
          // Zielmarken auf der Platte (nur für Menschen, wenn sie als Nächstes schlagen)
          for (const X of S) {
            const m = marken[X.k], dran = X.mensch && ((zustand === 'aufschlag' && aufschlaeger === X.k) || (zustand === 'spiel' && b.aktiv && b.letzter !== X.k));
            m.visible = dran;
            if (dran) { const z = zielPunkt(X.k); welt(z.sZ, TH + 0.004, z.lZ, m.position); m.scale.setScalar(1 + Math.sin(zeit * 7) * 0.12); }
          }
          // Schläger in der Hand (Arm folgt per IK); kurz vor und nach dem Treffer am Ball
          const fig = figuren();
          for (const X of S) {
            const Sch = rackets[X.k], f = fig[X.k];
            const u = X.schwung >= 0 ? Math.min(1, X.schwung) : (b.aktiv ? 0.1 : 0.3);
            schlaegerLokal(X, u, _sl); welt(_sl.x, _sl.y, _sl.z, Sch.position);
            const nah = X.anflug && X.anflug.t < 0.1 ? 1 - X.anflug.t / 0.1 : Math.max(0, 1 - (zeit - X.kontaktZ) / 0.1);
            if (nah > 0 && b.aktiv) Sch.position.lerp(ball.position, nah * 0.75);
            Sch.rotation.set(0, yaw[X.k], 0); Sch.rotateX(-0.25 - u * 0.5); Sch.rotateZ(X.dir * (_sl.x > X.s ? -0.3 : 0.3));
            if (f && f.hand) {
              const H = f.hand.R; H.w = 1; H.ziel = (H.ziel || new THREE.Vector3()).copy(Sch.position); H.ziel.y -= 0.08;
              _q.copy(Sch.quaternion); H.richtung = (H.richtung || new THREE.Vector3()).set(0, 1, 0).applyQuaternion(_q);
              H.flaeche = (H.flaeche || new THREE.Vector3()).set(0, 0, 1).applyQuaternion(_q); H.faust = 0.85; H.pol = (H.pol || new THREE.Vector3()).set(0, -1, 0);
              f.lehnen(0.14);
              // Der Griff sitzt immer in der Faust – auch wenn der Arm das Ziel nicht ganz erreicht
              if (f.handPos && f.handPos('R', _hd) && _hd.distanceTo(Sch.position) < 0.9) { _hd.addScaledVector(H.richtung, 0.1); Sch.position.lerp(_hd, 1 - (b.aktiv ? nah * 0.6 : 0)); }
            }
          }
          // Zielfelder im HUD
          for (const X of S) {
            const el = felder[X.k]; if (!el) continue;
            const a = zielAnzeige(X.k); el.style.setProperty('--u', a.u.toFixed(3)); el.style.setProperty('--w', a.w.toFixed(3));
            el.classList.toggle('dran', marken[X.k].visible);
          }
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          kamera(dt);
        },
        // Testhilfen
        druck, zielSetzen: (k, s, t) => { S[k].ziel.s = s; S[k].ziel.t = t; klemme(S[k].ziel); },
        info: () => ({ zustand, punkte: [S[0].p, S[1].p], ballwechsel, art: b.art, letzter: b.letzter, aktiv: b.aktiv, aufschlaeger, hilfe,
          anflug: S.map((X) => (X.anflug ? X.anflug.t : null)), fenster: S.map((X) => X.fenster), dbg }),
      };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; } };
}
