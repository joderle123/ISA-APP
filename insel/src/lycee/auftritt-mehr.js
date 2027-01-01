// „Wie du wirkst“, Situationen mit mehreren Leuten. Regeln ohne Grafik, aufgerufen von auftritt-regeln.js.
// Neu dabei: Man schaut eine bestimmte Person an (e.auf: 'a' | 'b' | 'c'), und zu ihr spricht man. Wo man steht, entscheidet mit.
// streit: a kommt nicht weg, b steht davor. Drei Arten von b brauchen Verschiedenes. gruppe: Drei reden, man will dazu.
const k01 = (x) => Math.max(0, Math.min(1, x)), wn = (w) => Math.atan2(Math.sin(w), Math.cos(w)), PI = Math.PI, hyp = Math.hypot;
export const TUER = { x: 0, z: -1.7, r: 1.0 };
export const MEHR = {
  streit: { sy: '🧱', titel: 'Jemand kommt nicht weg', text: 'Sorge dafür, dass {n} da rauskommt.', start: [-3.6, 2.3, 2.1], ort: [2.75, -1.25, -0.15], stand: 'klein', eigen: 'streit', mit: ['b'],
    zu: { a: 'Komm,| wir gehen.', b: 'Hör auf.| Das reicht.' },
    typen: {
      publikum: { max: 1, hitze: 0.3, nah: 1.15, laut: 0.75, reden: 0.2, blick: 0.045, zwischen: 0.1, mut: 0.45 },
      wut: { max: 1, hitze: 0.58, nah: 1.9, laut: 0.52, reden: -0.05, blick: 0, zwischen: 0.5, mut: 0.6 },
      spass: { max: 1, hitze: 0.15, nah: 0.7, laut: 0.9, reden: -0.02, blick: -0.01, zwischen: 0.05, mut: 0.75 } } },
  gruppe: { sy: '👥', titel: 'Drei stehen zusammen', text: 'Finde heraus, ob und wie du dazukommst.', start: [-3.7, 1.9, 1.9], ort: [0, 0, 0], stand: '', eigen: 'gruppe', mit: ['b', 'c'],
    zu: { a: 'Hey.| Worüber redet ihr?' },
    typen: {
      offen: { max: 0.55, r: 0.72, rede: 3.1, pause: 1.7, hoert: 0.14, stoert: 0.5, braucht: 0.45 },
      laut: { max: 0.75, r: 0.78, rede: 2.4, pause: 1.1, hoert: 0.5, stoert: 0.14, braucht: 0.4 },
      zu: { max: 0.45, r: 0.55, rede: 3.4, pause: 1.9, hoert: 0.1, stoert: 0.5, braucht: 9, privat: 1 } } },
};
export function mehrStart(Z, zufall = Math.random) {
  const { L, T, a } = Z; Z.da = 1; Z.druck = T.hitze || 0; Z.hoch = Z.druck; Z.auf = 'a';
  if (L.eigen === 'streit') { Z.b = { x: a.x - 0.35, z: a.z + 0.85, w: PI + 0.35, geht: 0, weg: 0 }; Z.mut = T.mut ? 0.05 : 0; return; }
  const C = Z.C = { x: 0.9, z: 0.05 }, g = Z.luecke = -0.95 + zufall() * 0.8; Z.winkel = T.privat ? [g + PI, g + PI / 3, g - PI / 3] : [g + PI, g + PI * 0.5, g - PI * 0.5];
  ['a', 'b', 'c'].forEach((n, i) => { const w = Z.winkel[i], o = n === 'a' ? a : (Z[n] = { geht: 0 }); o.x = C.x + Math.sin(w) * T.r; o.z = C.z + Math.cos(w) * T.r; o.w = wn(w + PI); }); Z.rede = { wer: 'b', t: T.rede, an: true }; Z.will = 0; Z.platz = 0;
}
const schiebe = (o, x, z, v, dt) => { const dx = x - o.x, dz = z - o.z, q = hyp(dx, dz); if (q < 0.03) { o.geht = 0; return true; } const s = Math.min(q, v * dt); o.x += dx / q * s; o.z += dz / q * s; o.geht = s / dt; return false; }, dreh = (o, w, v, dt) => { const q = wn(w - o.w); o.w += Math.max(-v * dt, Math.min(v * dt, q)); };
// h: { sprechen, weiter, schluss, staerkster } aus auftritt-regeln.js
export function mehrSchritt(Z, e, dt, aus, h) {
  const { a } = Z, ziel = Z[e.auf] || a, dx = e.x - ziel.x, dz = e.z - ziel.z, d = hyp(dx, dz), M = Z.mess, schaut = e.blick && Math.abs(wn(Math.atan2(-dx, -dz) - e.w)) < 1.3; if (Z.wort === 0) Z.auf = e.auf || 'a';
  Z.schaut = schaut; Z.d = hyp(e.x - a.x, e.z - a.z); M.nah = Math.min(M.nah, Z.d, Z.b ? hyp(e.x - Z.b.x, e.z - Z.b.z) : 9); if (e.spricht) { M.sprach += dt; M.laut += e.laut * dt; M.flott += e.tempo * dt; if (schaut) M.blick += dt; }
  const ohr = e.laut - Math.max(0, d - 1) * 0.1, ruhig = hyp(e.vx || 0, e.vz || 0) < 0.15, dr = {}, D = (n, v) => { if (v > 0) { dr[n] = v; Z.grund[n] = (Z.grund[n] || 0) + v * dt; } }; h.sprechen(Z, e, dt, aus, Z.d);
  const neu = (ab) => { const s = Object.values(dr).reduce((p, q) => p + q, 0); Z.druck = k01(Z.druck + (s - ab) * dt); Z.hoch = Math.max(Z.hoch, Z.druck); Z.dr = dr; };
  return (Z.L.eigen === 'streit' ? streit : gruppe)(Z, e, dt, aus, h, { schaut, ohr, ruhig, D, neu, d });
}
function streit(Z, e, dt, aus, h, { schaut, ohr, ruhig, D, neu }) {
  const { T, a, b } = Z, db = hyp(e.x - b.x, e.z - b.z), da = Z.d, dab = hyp(a.x - b.x, a.z - b.z), wA = Math.atan2(e.x - a.x, e.z - a.z), wAB = Math.atan2(b.x - a.x, b.z - a.z), neben = Math.abs(wn(wA - wAB)), zuB = e.auf === 'b', kommt = -((e.vx || 0) * (e.x - b.x) + (e.vz || 0) * (e.z - b.z)) / Math.max(0.1, db);
  // ---- b: Was heizt an, was kühlt ab
  const mitten = da < dab + 0.1 && neben < 0.75 && db < 1.1 && !Z.folgt; D('nah', k01((T.nah - db) / 0.7) * (Z.folgt ? 0.12 : 0.34)); if (mitten) D('mitten', T.zwischen); if (db < 3) D('schnell', Math.max(0, kommt - 1.25) * 0.4);
  if (e.spricht) { D('laut', Math.max(0, e.laut - T.laut) * 1.5); if (zuB) { D('reden', T.reden); D('hetzt', Math.max(0, e.tempo - 0.6) * 0.8); } } if (zuB && schaut) { D('blick', T.blick); if (e.arme === 'zeigen' && db < 3.4) D('arme', 0.26); }
  neu(0.03 + (zuB && e.spricht && T.reden < 0 && e.laut <= T.laut ? 0.05 : 0) + (e.arme === 'offen' && db < 3.4 ? 0.02 : 0) + (b.weg ? 0.05 : 0));
  // ---- a: Mut wächst, wenn jemand neben ihr steht, sie ansieht und ruhig spricht
  const sieht = neben > 0.55 && da < 2.9; Z.mut = k01(Z.mut + ((sieht ? 0.05 : 0) + (sieht && !zuB && schaut ? 0.07 : 0) + (sieht && !zuB && e.spricht && ohr > 0.12 && e.laut < 0.75 ? 0.26 : 0) + (b.weg ? 0.15 : 0) + (sieht && da < 1.3 ? 0.03 : 0) - (Z.druck > 0.8 ? 0.16 : 0)) * dt); if (sieht && !Z.sah) { Z.sah = true; Z.ist('siehtdich', {}); }
  if (Z.druck > 0.78 && !Z.heiss) { Z.heiss = true; Z.ist('heiss', { warum: h.staerkster(Z.dr) || h.staerkster(Z.grund) }); } else if (Z.druck < 0.6) Z.heiss = false;
  if (Z.druck >= 1) { Z.antwort = 'hau'; Z.sagtWer = 'b'; aus.push('antwort'); return h.schluss(Z, 'eskaliert', false, aus); }
  // ---- Bewegung
  a.geht = b.geht = 0; if (b.weg) { schiebe(b, b.zx, b.zz, 0.9, dt); } dreh(b, zuB && e.spricht || Z.druck > 0.7 && db < 2.6 ? Math.atan2(e.x - b.x, e.z - b.z) : Math.atan2(a.x - b.x, a.z - b.z), 3, dt);
  if (Z.folgt) { Z.folgt += dt; if (da > 1.05) { const um = a.z < b.z + 0.2 && a.x > b.x - 0.4; um ? schiebe(a, b.x - 1.0, Math.min(-0.95, b.z - 0.55), 1.25, dt) : schiebe(a, e.x, e.z, Math.min(1.7, 0.7 + da * 0.5), dt); dreh(a, Math.atan2(um ? b.x - 1 - a.x : e.x - a.x, um ? -0.3 : e.z - a.z), 6, dt); } if (dab > 2.9) { Z.ist('draussen', {}); return h.schluss(Z, 'raus', true, aus); } if (Z.folgt > 26) return h.schluss(Z, 'stehen', false, aus); } else dreh(a, sieht && Z.mut > 0.3 ? wA * 0.6 + wAB * 0.4 : wAB, 2, dt);
  if (!Z.folgt && Z.t > 80) return h.schluss(Z, 'stehen', false, aus);
  // ---- Ein Satz ist fertig: Zu wem?
  if (!Z.fertig || Z.seit < 0.9) return aus; const an = Z.auf, sag = (w, t) => { Z.antwort = t; Z.sagtWer = w; aus.push('antwort'); };
  if (ohr < 0.1) { Z.ist('leise', {}); sag(an, an === 'a' ? 'was' : 'hae'); h.weiter(Z); return aus; }
  if (an === 'a') { if (Z.folgt) { /* geht schon mit */ } else if (Z.mut >= T.mut && Z.druck < 0.85) { Z.folgt = 0.01; Z.ist('mit', {}); sag('a', 'mit'); } else { Z.ist('traut', { heiss: Z.druck > 0.5 }); sag('a', 'traut'); Z.mut = k01(Z.mut + 0.08); } }
  else { const ernst = schaut && e.laut >= 0.36 && e.tempo < 0.7 && db < 3; Z.nB = (Z.nB || 0) + 1; if (Z.typ === 'spass') { if (ernst && !b.weg) zurueck(Z, 'spass'); else sag('b', 'egal'); } else if (Z.typ === 'wut') { if (e.laut < 0.55 && e.tempo < 0.55 && db > 1.3 && e.arme !== 'zeigen') { Z.druck = k01(Z.druck - 0.2); if (Z.druck < 0.34 && !b.weg) zurueck(Z, 'ruhig'); else sag('b', 'misch'); } else { Z.druck = k01(Z.druck + 0.16); sag('b', 'was2'); } } else { Z.druck = k01(Z.druck + 0.1); Z.ist('buehne', {}); sag('b', 'buehne'); } }
  function zurueck(Z2, t) { b.weg = 1; b.zx = b.x + 0.25; b.zz = b.z + 1.15; Z2.mut = k01(Z2.mut + 0.35); Z2.ist('bweg', {}); sag('b', t); }
  h.weiter(Z); void ruhig; return aus;
}
export function aufsicht(Z, h) { const aus = []; Z.ist('aufsicht', {}); Z.ende = { wie: 'aufsicht', gut: true, sterne: Z.typ === 'wut' || Z.druck > 0.6 ? 3 : 2 }; Z.ist('ende', { wie: 'aufsicht' }); void h; return aus; }
function gruppe(Z, e, dt, aus, h, { schaut, ruhig, D, neu }) {
  const { T, C, rede: R } = Z, dx = e.x - C.x, dz = e.z - C.z, d = hyp(dx, dz), w = Math.atan2(dx, dz), inL = Math.abs(wn(w - Z.luecke)) < 0.62 && d > 0.6 && d < 1.55, ohr = e.laut - Math.max(0, d - 1) * 0.1; Z.dC = d; Z.drin = inL;
  // ---- Das Gespräch läuft weiter: reden, Pause, die nächste Person redet
  if (Z.halt > 0) Z.halt -= dt; else { R.t -= dt; if (R.t <= 0) { R.an = !R.an; if (R.an) { const o = ['a', 'b', 'c'].filter((x) => x !== R.wer); R.wer = o[Math.floor((Z.t * 7.3) % 1 * o.length)]; } R.t = (R.an ? T.rede : T.pause) * (0.85 + ((Z.t * 3.7) % 1) * 0.3); } }
  if (d < (T.privat ? 1.5 : 0.62)) D('nah', T.privat ? 0.16 : 0.4); if (!inL && d < 1.35 && !T.privat) D('hinten', 0.11); if (d < 2.5) D('schnell', Math.max(0, -((e.vx || 0) * dx + (e.vz || 0) * dz) / d - 1.3) * 0.3);
  if (e.spricht) { if (R.an && Z.wort > 0.3 && Z.wort < 2.2) { D('rein', T.stoert); if (!Z.rein && T.stoert > 0.3) { Z.rein = true; Z.ist('rein', {}); } } D('laut', Math.max(0, e.laut - (T.hoert + 0.5)) * 1.2); } else if (!R.an) Z.rein = false; if (e.arme === 'zeigen' && d < 2.4) D('arme', 0.14); neu(0.07);
  // ---- Dazugehören: in der Lücke stehen, ruhig sein, die Person ansehen, die gerade redet
  const hoert = inL && ruhig && schaut && (!R.an || e.auf === R.wer); if (inL && ruhig) Z.platz += dt; else Z.platz = Math.max(0, Z.platz - dt * 2); if (!T.privat) Z.will = k01(Z.will + (hoert ? (R.an ? 0.11 : 0.05) : inL && ruhig ? 0.035 : d < 2.2 && !inL ? -0.03 : 0) * (e.arme === 'verschraenkt' ? 0.6 : 1) * dt);
  Z.ernst = Z.will; const auf = !T.privat && Z.platz > 1.4 ? 1 : 0; if (auf && !Z.ruck) { Z.ruck = true; Z.ist('ruecken', {}); } for (const [n, i, s] of [['b', 1, 1], ['c', 2, -1]]) { const o = Z[n], ww = Z.winkel[i] + (auf ? s * 0.26 : 0); schiebe(o, C.x + Math.sin(ww) * T.r, C.z + Math.cos(ww) * T.r, 0.5, dt); } Z.a.geht = 0;
  if (T.privat) { if (d < 2.9 && schaut) Z.sahN = (Z.sahN || 0) + dt; if (d < 1.9 && !Z.still) { Z.still = true; Z.ist('verstummt', {}); } if (d < 1.9) { Z.halt = 0.6; R.an = false; } if (((Z.sahN || 0) > 1.2 || Z.nr > 0) && d > 3.25) return h.schluss(Z, 'privat', true, aus); }
  if (Z.druck > T.max && !Z.zuviel) { Z.zuviel = true; Z.ist('zuviel', { warum: h.staerkster(Z.dr) || h.staerkster(Z.grund) }); } else if (Z.druck < T.max * 0.6) Z.zuviel = false; if (Z.druck >= 0.97) { Z.antwort = 'gehweg'; Z.sagtWer = 'b'; aus.push('antwort'); return h.schluss(Z, 'nichtdabei', false, aus); } if (Z.t > 90) return h.schluss(Z, 'nichtdabei', false, aus);
  if (!Z.fertig || Z.seit < 0.8) return aus; const sag = (wer, t) => { Z.antwort = t; Z.sagtWer = wer; Z.halt = 2; R.an = false; aus.push('antwort'); };
  if (ohr < T.hoert) { Z.ist('leise', {}); sag('b', 'hae'); Z.nr = Math.max(0, Z.nr - 1); Z.taubN = (Z.taubN || 0) + 1; if (Z.taubN > 3) { h.weiter(Z); return h.schluss(Z, 'nichtdabei', false, aus); } } else if (T.privat) { Z.ist('gerade', {}); sag('b', 'gerade'); if (Z.nr > 1) { h.weiter(Z); return h.schluss(Z, 'nichtdabei', false, aus); } }
  else if (Z.will >= T.braucht && Z.druck < T.max && inL) { Z.ist('klardabei', {}); sag('a', 'dabei'); h.weiter(Z); return h.schluss(Z, 'dabei', true, aus); } else { Z.ist('warte', { luecke: inL }); sag(Z.nr % 2 ? 'b' : 'c', 'warte'); if (Z.nr > 3) { h.weiter(Z); return h.schluss(Z, 'nichtdabei', false, aus); } }
  h.weiter(Z); return aus;
}
// ---------- Probeläufe für Tests. art: { auf: 'a'|'b', stell: [x, z], laut, tempo, arme, max, fuehrt, pause, folgtRede, v, weg }
export function mehrProbe(Z, schritt, art) {
  const L = Z.L, e = { x: L.start[0], z: L.start[1], w: L.start[2], blick: art.blick !== false, auf: art.auf || 'a', arme: art.arme || 'locker', spricht: false, laut: art.laut, tempo: art.tempo, vx: 0, vz: 0 }, dt = 1 / 30;
  for (let i = 0; i < 30 * 95 && !Z.ende; i++) { let p = art.stell; if (Z.C && !p) p = art.fern ? [Z.C.x - 2.4, Z.C.z + 0.6] : [Z.C.x + Math.sin(Z.luecke) * 1.0, Z.C.z + Math.cos(Z.luecke) * 1.0]; if (art.fuehrt && Z.folgt) p = [-3.2, 1.6]; if (art.weg && (Z.nr > 0 || (Z.sahN || 0) > 1.5)) p = [-3.9, 2.6]; if (art.fuehrt && Z.L.eigen === 'streit' && Z.b.weg) e.auf = 'a';
    const dx = p[0] - e.x, dz = p[1] - e.z, q = hyp(dx, dz), v = Math.min(art.v || 1, q / dt); e.vx = e.vz = 0; if (q > 0.05) { e.vx = dx / q * v; e.vz = dz / q * v; e.x += e.vx * dt; e.z += e.vz * dt; } if (art.folgtRede && Z.rede.an) e.auf = Z.rede.wer; const o = Z[e.auf]; e.w = Math.atan2(o.x - e.x, o.z - e.z);
    e.spricht = q < 0.1 && !Z.fertig && Z.seit > (art.ruhe || 0.8) && Z.nr < (art.max === undefined ? 9 : art.max) && (!art.pause || Z.wort > 0 || (!Z.rede.an && Z.rede.t > 0.7)) && Z.t > (art.warte || 0); schritt(Z, e, dt); }
  return Z;
}
