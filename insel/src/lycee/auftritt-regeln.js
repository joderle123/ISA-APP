// „Wie du wirkst“: Regeln ohne Grafik. Es gibt keine richtige Antwort zum Antippen: Die andere Person reagiert laufend auf Abstand,
// Winkel, Blick, Arme, Lautstärke, Tempo und darauf, wie schnell man herankommt. Jede Person verträgt und braucht etwas anderes.
// druck = wie bedrängt sie sich fühlt, ernst = wie ernst sie einen nimmt (beim Trösten: wie weit sie sich öffnet), da = ob sie überhaupt zuhört.
import { MEHR, mehrStart, mehrSchritt, mehrProbe } from './auftritt-mehr.js';
const k01 = (x) => Math.max(0, Math.min(1, x)), wn = (w) => Math.atan2(Math.sin(w), Math.cos(w));
export const FELD = { x: 4.2, z0: -1.7, z1: 3.1 }, BANK = { x: 0, z: -0.15, b: 1.15, platz: 0.5 };
// nah: näher wird unangenehm (m) · max: so viel Druck geht · braucht: so ernst muss es wirken · lautMax/hoert: Lautstärke 0…1 · starr: Sekunden Blick am Stück
export const LAGEN = {
  kopf: { sy: '🎧', titel: 'Meine Kopfhörer', text: 'Verliehen vor zwei Wochen. Hol sie zurück.', start: [-3.5, 1.9, 2.2], ort: [0.6, 0, -0.35], stand: 'handy',
    saetze: ['Hey.| Meine Kopfhörer.| Ich brauche sie heute zurück.', 'Heute,| nicht morgen.', 'Ich brauche sie heute.', 'Gib sie mir bitte| jetzt.'],
    typen: {
      unsicher: { nah: 1.35, max: 0.42, braucht: 0.36, lautMax: 0.5, hoert: 0.16, starr: 3.2, flieht: 1 },
      abgelenkt: { nah: 0.85, max: 0.75, braucht: 0.36, lautMax: 0.85, hoert: 0.44, starr: 7, flieht: 0.4, taub: 1 },
      hart: { nah: 0.7, max: 0.62, braucht: 0.82, lautMax: 0.68, hoert: 0.2, starr: 9, flieht: 0 },
      gruppe: { nah: 1, max: 0.5, braucht: 0.45, lautMax: 0.55, hoert: 0.2, starr: 5, flieht: 0.5, warte: 11 } } },
  nein: { sy: '✋', titel: 'Mein Handy', text: 'Jemand will es kurz haben. Du willst das nicht.', start: [-0.9, 0.6, 1.4], ort: [3.4, 1.0, -1.6], stand: 'offen',
    saetze: ['Nein.', 'Nein,| ich gebe es nicht her.', 'Nein.', 'Ich habe Nein gesagt.'],
    fragen: ['Kann ich kurz dein Handy haben?', 'Nur zwei Minuten.', 'Komm schon. Ich gebe es dir gleich zurück.', 'Warum denn nicht?'],
    typen: {
      bittet: { nah: 0.8, max: 0.55, braucht: 0.36, lautMax: 0.6, hoert: 0.16, starr: 6, flieht: 0.3, ruecken: 0.9, noetig: 1 },
      draengt: { nah: 0.45, max: 0.72, braucht: 0.47, lautMax: 0.8, hoert: 0.25, starr: 12, flieht: 0, ruecken: 0.55, noetig: 2 },
      kumpel: { nah: 0.55, max: 0.6, braucht: 0.42, lautMax: 0.65, hoert: 0.2, starr: 8, flieht: 0, ruecken: 0.7, noetig: 2 } } },
  sitzt: { sy: '🪑', titel: 'Jemand sitzt allein', text: 'Heute ist etwas anders als sonst. Finde heraus, was guttut.', start: [-3.5, 2.3, 2.2], ort: [-0.5, -0.15, 0], stand: 'klein', bank: true,
    saetze: ['Hey.', 'Ich bin da,| wenn du magst.', 'Kein Stress.'],
    typen: {
      traurig: { nah: 0.7, max: 0.5, braucht: 1, lautMax: 0.42, hoert: 0.08, starr: 3, flieht: 0, ring: [0.75, 1.5] },
      wuetend: { nah: 2.1, max: 0.5, braucht: 1, lautMax: 0.45, hoert: 0.1, starr: 2, flieht: 0, ring: [2, 3.3], kuehlt: 9 },
      ruhe: { nah: 1.2, max: 0.55, braucht: 1, lautMax: 0.4, hoert: 0.08, starr: 2.5, flieht: 0, allein: 1 } } },
  ...MEHR,
};
export const teileVon = (s) => s.split('|').map((t) => t.trim());
export const worteVon = (s) => teileVon(s).flatMap((t, i) => t.split(/\s+/).map((w, j) => ({ w, teil: i, erst: j === 0 })));
export const worttempo = (tempo) => 1.3 + tempo * 3.9;   // Wörter in der Sekunde
export function neueSzene(lage, typ) {
  const L = LAGEN[lage], T = L.typen[typ];
  const Z = { lage, typ, L, T, t: 0, druck: 0, ernst: 0, da: T.taub ? 0 : lage === 'kopf' ? 0.15 : 0.4, hoch: 0, starr: 0, nr: 0, satz: 0, wort: 0, seit: 99, redet: 0, still: 0, ende: null, heimlich: 0,
    a: { x: L.ort[0], z: L.ort[1], w: L.ort[2], geht: 0 }, frage: 0, frageT: 0, fest: 0, freunde: !!T.warte, warte: T.warte || 0, wut: T.kuehlt || 0, grund: {}, mess: { nah: 9, tempo: 0, blick: 0, sprach: 0, laut: 0, flott: 0, rueck: 0, auf: 0 }, log: [] };
  Z.ist = (art, mehr) => { Z.log.push({ t: Z.t, art, ...mehr }); }; if (L.eigen) mehrStart(Z);
  return Z;
}
// e: { x, z, w, blick, arme: 'locker'|'offen'|'verschraenkt'|'zeigen', spricht, laut, tempo, sitzt, vx, vz }
export function schritt(Z, e, dt) {
  if (Z.ende) return []; const { T, L, a } = Z, aus = []; Z.t += dt; if (L.eigen) return mehrSchritt(Z, e, dt, aus, { sprechen, weiter, schluss, staerkster }) || aus;
  const dx = e.x - a.x, dz = e.z - a.z, d = Math.max(0.05, Math.hypot(dx, dz)), zuMir = Math.atan2(dx, dz), seite = Math.abs(wn(zuMir - a.w)), zuIhr = Math.abs(wn(Math.atan2(-dx, -dz) - e.w));
  const kommt = -((e.vx || 0) * dx + (e.vz || 0) * dz) / d, schaut = e.blick && zuIhr < 1.15, sieht = seite < 1.25, M = Z.mess; Z.d = d; Z.seite = seite; Z.schaut = schaut; Z.zuMir = zuMir;
  M.nah = Math.min(M.nah, d); if (d < 3.2) M.tempo = Math.max(M.tempo, kommt);
  // ---- Druck: jede Ursache einzeln, damit der Rückblick sagen kann, woran es lag
  const voll = (seite < 0.7 ? 1 : 0.55) * (zuIhr < 0.6 ? 1 : 0.75), dr = {}, D = (n, v) => { if (v > 0) { dr[n] = v; Z.grund[n] = (Z.grund[n] || 0) + v * dt; } };
  D('nah', k01((T.nah - d) / 0.55) * (L.bank ? 0.26 : 0.55) * voll); if (d < 3.4) D('schnell', Math.max(0, kommt - 1.15) * 0.42);
  Z.starr = schaut && sieht ? Z.starr + dt : Math.max(0, Z.starr - dt * 2.5); if (d < 3.2) D('starr', Z.starr > T.starr && Z.druck < T.max * 0.85 ? 0.16 : 0);
  if (e.spricht) { D('laut', Math.max(0, e.laut - T.lautMax) * 1.7); D('hetzt', Math.max(0, e.tempo - 0.62) * 0.75); }
  if (d < 3.4 && sieht) { D('arme', e.arme === 'zeigen' ? 0.24 : e.arme === 'verschraenkt' ? 0.05 : 0); }
  if (seite > 2.1 && d < 1.3) D('hinten', 0.2);
  const summe = Object.values(dr).reduce((p, q) => p + q, 0); Z.druck = k01(Z.druck + (summe - (summe > 0.02 ? 0.02 : 0.085) - (e.arme === 'offen' && sieht ? 0.03 : 0)) * dt); Z.hoch = Math.max(Z.hoch, Z.druck); Z.dr = dr;
  // ---- Zuhören: gesehen werden, gehört werden
  const ohr = e.laut - Math.max(0, d - 1) * 0.11, gehoert = e.spricht && ohr > T.hoert; Z.gehoert = gehoert;
  Z.da = k01(Z.da + (gehoert ? 1.1 : sieht && d < 2.4 ? (T.taub ? 0.07 : 0.2) : d < 3 ? 0.02 : -0.05) * dt); if (Z.da > 0.45 && !M.auf && !L.bank) { M.auf = Z.t; Z.ist('schautauf', { d }); }
  // ---- Ernst
  if (e.spricht) { M.sprach += dt; M.laut += e.laut * dt; M.flott += e.tempo * dt; if (schaut) M.blick += dt; }
  const ruhig = Math.hypot(e.vx || 0, e.vz || 0) < 0.15;
  if (!L.bank) {
    const guete = (schaut ? 1 : 0.3) * (zuIhr < 0.8 ? 1 : 0.55) * (e.tempo < 0.68 ? 1 : 0.45) * (e.arme === 'zeigen' ? 0.55 : e.arme === 'verschraenkt' ? 0.8 : 1) * (ruhig ? 1 : 0.55) * k01((ohr - T.hoert) / 0.16 + 0.35) * (d > 2.9 ? 0.5 : 1);
    if (gehoert && Z.da > 0.3 && !Z.fertig) Z.ernst = k01(Z.ernst + 0.55 * guete * worttempo(e.tempo) / Math.max(1, (Z.worte || [1, 1, 1]).length) * dt);
    else if (!e.spricht && Z.seit < 5 && Z.nr > 0 && schaut && ruhig && d < 2.9) Z.ernst = k01(Z.ernst + 0.085 * dt);   // dableiben und schweigen wirkt auch
    if (Z.nr > 0 && kommt < -0.25 && d < 2.6) { M.rueck += -kommt * dt; Z.ernst = k01(Z.ernst - 0.3 * dt); }
  }
  // ---- Die andere Person bewegt sich
  a.geht = 0; const geh = (w, v) => { const nx = Math.max(-FELD.x, Math.min(FELD.x, a.x + Math.sin(w) * v * dt)), nz = Math.max(FELD.z0 + 0.5, Math.min(FELD.z1, a.z + Math.cos(w) * v * dt)); a.geht = Math.hypot(nx - a.x, nz - a.z) / dt * (Math.cos(wn(w - a.w)) < 0 ? -1 : 1); a.x = nx; a.z = nz; }, dreh = (w, v) => { const q = wn(w - a.w); a.w += Math.max(-v * dt, Math.min(v * dt, q)); };
  if (Z.freunde && Z.warte > 0) { Z.warte -= dt; if (Z.warte <= 0) { Z.freunde = false; Z.ist('allein'); aus.push('freundeweg'); } }
  if (!L.bank) {
    if (T.flieht && Z.druck > 0.16 && d < T.nah + 0.15) { if (!Z.wich) { Z.wich = true; Z.ist('weicht', { d, warum: staerkster(dr) }); } geh(zuMir + Math.PI, 0.62 * T.flieht + 0.2); } else if (d > T.nah + 0.3) Z.wich = false;
    if (Z.druck > T.max * 0.8 && T.flieht) dreh(zuMir + (wn(a.w - zuMir) >= 0 ? 0.9 : -0.9), 1.6); else if (Z.da > 0.45) dreh(zuMir, 2.4 * k01(Z.da + 0.2));
  }
  if (Z.druck > T.max && !Z.zuviel) { Z.zuviel = true; Z.ist('zuviel', { d, warum: staerkster(dr) || staerkster(Z.grund) }); } else if (Z.druck < T.max * 0.6) Z.zuviel = false;
  sprechen(Z, e, dt, aus, d);
  (L.bank ? sitzt : Z.lage === 'nein' ? nein : kopf)(Z, e, dt, aus, { d, geh, dreh, sieht, schaut, ruhig, kommt });
  return aus;
}
// Sprechen: Wort für Wort, solange der Finger hält
export const satzVon = (Z) => (Z.L.zu ? Z.L.zu[Z.auf] || Z.L.zu.a : Z.L.saetze[Math.min(Z.nr, Z.L.saetze.length - 1)]);
function sprechen(Z, e, dt, aus, d) {
  const W = worteVon(satzVon(Z)); Z.worte = W;
  if (e.spricht && !Z.fertig && Z.seit > 0.25) { const alt = Math.floor(Z.wort); if (Z.wort === 0) { Z.ist('sagt', { d }); Z.sE = Z.ernst; aus.push('wort0'); } Z.wort += worttempo(e.tempo) * dt; for (let i = alt + 1; i <= Math.floor(Z.wort) && i < W.length; i++) aus.push('wort' + i); if (Z.wort >= W.length) { Z.fertig = true; Z.seit = 0; Z.nr++; if (Z.da < 0.3) Z.ungehoert = true; } } else Z.seit += dt;
  if (!e.spricht && Z.wort > 0 && !Z.fertig) { Z.pause = (Z.pause || 0) + dt; if (Z.pause > 3.5) { Z.fertig = true; Z.seit = 0; Z.nr++; } } else Z.pause = 0;
}
export const staerkster = (g) => Object.entries(g || {}).sort((a, b) => b[1] - a[1]).filter((x) => x[1] > 0.01).map((x) => x[0])[0] || null;
const weiter = (Z) => { Z.fertig = false; Z.wort = 0; Z.seit = 0; Z.ungehoert = false; };
const schluss = (Z, wie, gut, aus) => { Z.ende = { wie, gut, sterne: gut ? (Z.hoch <= Z.T.max && Z.druck < Z.T.max * 0.75 ? 3 : 2) : 1 }; Z.ist('ende', { wie }); aus.push('ende'); };
function kopf(Z, e, dt, aus) {
  const T = Z.T; if (!Z.fertig || Z.seit < 1.5) return;
  if (Z.ungehoert || Z.da < 0.35) { Z.nr = Math.max(0, Z.nr - 1); Z.da = k01(Z.da + 0.12); Z.antwort = 'hm'; Z.ist('hm'); aus.push('antwort'); weiter(Z); Z.taubN = (Z.taubN || 0) + 1; if (Z.taubN > 3) schluss(Z, 'nichtgehoert', false, aus); return; }
  if (Z.druck > T.max) { if (T.flieht >= 0.5) { if (T.warte) { Z.antwort = 'zu'; aus.push('antwort'); return schluss(Z, 'abgewiesen', false, aus); } Z.antwort = 'da'; aus.push('antwort'); return schluss(Z, 'weggegangen', true, aus); } Z.antwort = 'laut'; Z.ist('laut'); aus.push('antwort'); Z.ernst *= 0.7; weiter(Z); if (++Z.fest > 1) schluss(Z, 'streit', false, aus); return; }
  if (Z.freunde && Z.ernst < 0.95) { Z.antwort = 'spaeter'; Z.ist('spaeter', { freunde: true }); aus.push('antwort'); weiter(Z); if (Z.nr > 3) schluss(Z, 'vertagt', false, aus); return; }
  if (Z.ernst >= T.braucht) { Z.antwort = 'klar'; Z.ist('klar', { d: Z.d }); aus.push('antwort'); return schluss(Z, 'zurueck', true, aus); }
  Z.antwort = 'morgen'; Z.ist('morgen', { d: Z.d, blick: Z.mess.sprach ? Z.mess.blick / Z.mess.sprach : 0 }); aus.push('antwort'); weiter(Z); if (Z.nr > 3) schluss(Z, 'vertagt', false, aus);
}
function nein(Z, e, dt, aus, { d, geh, dreh }) {
  const T = Z.T, a = Z.a;
  if (Z.frage === 0) { dreh(Z.zuMir, 4); if (d > 1.45) geh(Z.zuMir, 1.25); else { Z.frage = 1; Z.frageT = 0; aus.push('frage'); Z.ist('frage'); } Z.ernst = 0; return; }
  Z.frageT += dt; Z.da = 1; if (Z.druck < T.max && d > T.ruecken + 0.45 && Z.frage > 1) geh(Z.zuMir, 0.55);   // rückt nach
  if (d > 3.6 && Z.nr > 0) { Z.ist('gegangen', { d }); return schluss(Z, 'gegangen', true, aus); }
  if (Z.fertig && Z.seit > 1.2) {
    const plus = Z.ernst; if (Z.druck > T.max) { Z.antwort = 'laut'; Z.ist('laut', { warum: staerkster(Z.grund) }); aus.push('antwort'); weiter(Z); if (++Z.wut > 1) return schluss(Z, 'streit', false, aus); Z.frageT = -1.2; return; }
    if (plus >= T.braucht) { Z.fest++; Z.ist('fest', { d }); if (Z.fest >= T.noetig) { Z.antwort = 'okay'; aus.push('antwort'); return schluss(Z, 'steht', true, aus); } Z.ernst = 0.06; } else Z.ist('wackelt', { d, rueck: Z.mess.rueck });
    weiter(Z); Z.frage++; Z.frageT = 0; if (Z.frage > 5) return schluss(Z, 'weich', false, aus); aus.push('frage');
  } else if (!e.spricht && Z.wort === 0 && Z.frageT > 7) { Z.still++; Z.frage++; Z.frageT = 0; Z.ist('schweigt'); if (Z.still > 2) return schluss(Z, 'weich', false, aus); aus.push('frage'); }
  if (Z.druck < T.max) dreh(Z.zuMir, 2.5);
}
// Trösten: nicht reden, sondern da sein. Öffnet sich nur, solange Abstand, Seite und Ruhe stimmen.
function sitzt(Z, e, dt, aus, { d, ruhig, schaut }) {
  const T = Z.T; if (Z.fertig) { if (Z.nr > 2) Z.druck = k01(Z.druck + 0.22); weiter(Z); }
  if (Z.wut > 0) Z.wut -= dt * (d > T.nah ? 1 : 0.2);
  if (T.allein) { Z.da = 1; if (d < 2.4 && !Z.warn && Z.t > 1) { Z.warn = true; Z.ist('dreht', { d }); } if (Z.nr > 0 && d < 2.4) Z.war = true;
    if (Z.nr > 0 && d > 2.7) { Z.ernst = k01(Z.ernst + 0.2 * dt); if (Z.ernst >= 1) { Z.antwort = 'danke'; aus.push('antwort'); return schluss(Z, 'ruhe', true, aus); } } else if (d < 2) D2(Z, 0.035 * dt);
  } else {
    const seitlich = Z.seite > 0.75 || e.sitzt, passt = d >= T.ring[0] && d <= T.ring[1] && ruhig && Z.druck < T.max && Z.wut <= 0;
    if (passt) { const v = (e.sitzt && !T.kuehlt ? 0.16 : seitlich ? 0.1 : 0.06) * (schaut && Z.starr > 2 ? 0.45 : 1) * (Z.nr > 0 ? 1.15 : 0.8) * (e.arme === 'verschraenkt' ? 0.6 : 1) * (e.spricht ? 0.4 : 1); Z.ernst = k01(Z.ernst + v * dt); } else if (d > 3.6) Z.ernst = k01(Z.ernst - 0.05 * dt); if (Z.druck > T.max * 0.7) Z.ernst = k01(Z.ernst - 0.1 * dt);
    if (Z.ernst > 0.35 && !Z.kopfhoch) { Z.kopfhoch = true; Z.ist('hebt', { d }); } if (Z.ernst > 0.7 && !Z.sah) { Z.sah = true; Z.ist('schautan', { d }); }
    if (Z.ernst >= T.braucht && !e.spricht) { Z.antwort = 'erzaehlt'; aus.push('antwort'); return schluss(Z, 'offen', true, aus); }
  }
  if (Z.druck > T.max + 0.2) { Z.antwort = 'lassmich'; aus.push('antwort'); return schluss(Z, 'aufgestanden', false, aus); }
  if (Z.t > 75) return schluss(Z, 'nichts', false, aus);
}
const D2 = (Z, v) => { Z.druck = k01(Z.druck + v * 2.4); Z.grund.nah = (Z.grund.nah || 0) + v * 2.4; };
// ---------- Probeläufe für Tests: ein Auftreten, das auf jede Person gleich angewendet wird
export function probe(lage, typ, art) {
  if (LAGEN[lage].eigen) return mehrProbe(neueSzene(lage, typ), schritt, art);
  const Z = neueSzene(lage, typ), L = Z.L, e = { x: L.start[0], z: L.start[1], w: L.start[2], blick: true, arme: 'locker', spricht: false, laut: 0.4, tempo: 0.35, sitzt: false, vx: 0, vz: 0, ...art.e }, dt = 1 / 30; let halt = 0;
  for (let i = 0; i < 30 * 90 && !Z.ende; i++) { const a = Z.a, ziel = art.bank ? [0.5, -0.15] : art.weg && Z.nr > 0 ? [a.x - 3.2, a.z + 2.4] : [a.x + Math.sin(L.ort[2] + (lage === 'kopf' ? -0.7 : 0) + (art.seite || 0)) * art.d, a.z + Math.cos(L.ort[2] + (lage === 'kopf' ? -0.7 : 0) + (art.seite || 0)) * art.d]; let dx = ziel[0] - e.x, dz = ziel[1] - e.z, q = Math.hypot(dx, dz); e.vx = e.vz = 0;
    if (Z.t >= (art.warte || 0) && (q > 0.35 || (q > 0.06 && !halt)) && !(lage === 'nein' && !art.weg) && !e.sitzt) { const v = Math.min(art.v || 0.9, q / dt); e.vx = dx / q * v; e.vz = dz / q * v; e.x += e.vx * dt; e.z += e.vz * dt; halt = 0; if (q < 0.08) halt = 1; } else { halt = 1; if (art.bank) e.sitzt = true; }
    e.w = e.sitzt ? 0 : Math.atan2(a.x - e.x, a.z - e.z); if (art.blickSek) e.blick = (Z.t % (art.blickSek + 1)) < art.blickSek; const frei = lage === 'nein' ? Z.frage > 0 && Z.frageT > 0.8 : halt || art.rufen; e.spricht = frei && !Z.fertig && Z.seit > 0.4 && (Z.nr < (art.max || 9)); schritt(Z, e, dt); }
  return Z;
}
