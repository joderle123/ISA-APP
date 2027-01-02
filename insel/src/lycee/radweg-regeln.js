// „Mit dem Rad“: Verkehr als reine Rechnung (ohne Grafik). Die Straße ist ein Streifen: s = Weg nach vorn, x = quer (0 = Mittellinie, + = rechts). Regeln: Rechtsverkehr.
export const RUNDEN = {
  tuer: { sy: '🚪', titel: 'Autotüren', text: 'Abstand halten, sicher an Hindernissen vorbei.' },
  links: { sy: '↩️', titel: 'Links abbiegen', text: 'Umsehen, Arm raus, zur Mitte, warten.' },
  lkw: { sy: '🚛', titel: 'Der Lkw', text: 'Wo sieht dich der Fahrer nicht?' },
};
export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
const kl = (x, a, b) => Math.max(a, Math.min(b, x));
export const TEMPO = 5, PARK = 4.5, TUERKANTE = 2.35, BLOCK = 90, LINIE = 84, KREUZ = [100, 200, 300], LKW_L = 9, LAENGE = { tuer: 318, links: 62, lkw: 330 };
const GRENZ = { tuer: [-0.6, 3.15], links: [-0.3, 2.9], lkw: [0.4, 4.6] };
export function neueFahrt(id, z = Math.random) {
  const W = { id, t: 0, s: id === 'links' ? 22 : 4, x: id === 'tuer' ? 2.9 : id === 'lkw' ? 4.1 : 2.2, v: 0, vx: 0, leg: 0, arc: null, autos: [], park: [], hind: [], lkw: [], k: [], schauT: -9, handT: -9, handL: 0, schauL: 0, nah: 0, neben: 0, faelle: {}, rot: 0, nr: 0, fertig: false, halt: null };
  if (id === 'tuer') { const pl = [44, 86, 170, 212, 290].map((s) => s + Math.round(z() * 2 - 1) * 6.1), zu = 1 + Math.floor(z() * 3); let i = 0; for (let s = 16; s < 322; s += 6.1) { const q = pl.findIndex((a) => Math.abs(a - s) < 3.05), m = q >= 0; if (!m && z() < 0.13) { i++; continue; } W.park.push({ nr: i++, s, typ: Math.floor(z() * 4), farbe: Math.floor(z() * 7), person: m, geht: m && q !== zu, auf: 0, t: 0 }); } W.hind = [{ s0: 128, s1: 133.4, x: 1.5, art: 'liefer' }, { s0: 250, s1: 254, x: 1.6, art: 'mulde' }].map((h) => ({ ...h, schau: null, hand: null, raus: false })); }
  if (id === 'links') { const r = z(); W.k = [0, 1, 2].map((i) => ({ i, schau: null, hand: null, mitte: null, frei: true, da: 0 })); W.plan = [[[0, 7.5]], [[0, 8], [2.1, 8]], [[0, 8], [3.1 + r * 0.4, 7.5], [5.6 + r * 0.4, 8]]]; }
  if (id === 'lkw') W.lkw = KREUZ.map((s, i) => ({ i, sk: s, art: i === 1 ? 'ueber' : 'rot', blink: i < 2, farbe: i, da: i !== 1, vorn: s - 7, x: 1.75, v: 0, t: 0, gruen: false, bieg: 0, dreh: false, weg: false, hinten: null }));
  return W;
}
const kurz = (W, a, f) => W.t - a < f;
const melde = (W, E, art, o = {}) => { W.faelle[art] = (W.faelle[art] || 0) + 1; E.push({ art, ...o }); };
const stoss = (W, E, art, o) => { melde(W, E, art, { halt: true, ...o }); W.halt = art; W.v = 0; };
// Ausscheren: Hat man sich vorher umgesehen und den Arm gezeigt?
function ausscheren(W, o) { if (o.raus || W.x > 1.35) return; o.raus = true; o.schau = W.schauL > 0.3 && kurz(W, W.schauT, 4.5); o.hand = W.handL > 0.5 && kurz(W, W.handT, 6); return true; }
export function schritt(W, ein, dt) {
  const E = []; if (W.halt || W.fertig) return E; W.t += dt;
  // ---- eigenes Rad
  if (ein.schau) { if (!kurz(W, W.schauT, 0.3)) W.schauL = 0; W.schauT = W.t; W.schauL += dt; } if (ein.hand) { if (!kurz(W, W.handT, 0.5)) W.handL = 0; W.handT = W.t; W.handL += dt; }
  const ziel = ein.brems ? 0 : W.arc ? 3.4 : TEMPO; W.v += kl(ziel - W.v, -(ein.brems ? 4.6 : 3) * dt, 1.7 * dt); if (W.v < 0.05 && ein.brems) W.v = 0;
  const lenk = kl(ein.lenk || 0, -1, 1) * 1.9 * Math.min(1, 0.35 + W.v / 4) * (ein.hand ? 0.75 : 1); W.vx += (lenk - W.vx) * Math.min(1, dt * 5); const g = GRENZ[W.id];
  if (W.arc) { W.arc.p += W.v * dt / W.arc.l; if (W.arc.p >= 1) { W.arc = null; W.leg++; W.s = 8; W.x = 1.9; W.vx = 0; } }
  else { const s0 = W.s; W.s += W.v * dt; W.x = kl(W.x + W.vx * dt + (ein.hand && W.v > 1 ? Math.sin(W.t * 5) * 0.05 * dt : 0), g[0], g[1]); void s0; }
  if (W.id === 'tuer') tuer(W, E, dt); else if (W.id === 'links') links(W, E, dt); else lkw(W, E, dt);
  // ---- Autos in meiner Richtung: überholen mit Abstand oder bleiben dahinter
  for (const a of W.autos) { if (a.gegen) { a.s -= a.v * dt; continue; } const d = W.s - a.s, laesst = a.hinter || (d > 5 && d < 30 && (kurz(W, W.handT, 1.6) || W.x < 1.75)); let v = a.v0;
    if (laesst && d > 3) { a.hinter = true; v = kl(W.v + (d - 8) * 0.7, 0, a.v0); if (W.x > 1.9 && !kurz(W, W.handT, 1.5) && !naechstes(W, 14)) { a.warte = (a.warte || 0) + dt; if (a.warte > 1.2) { a.hinter = false; a.darf = true; } } else a.warte = 0; }
    const neben = d < 5.2 && d > -4.6; if (neben && !a.hinter && W.x < 1.3 && !a.hup) { a.hup = 1; melde(W, E, 'hupe'); } if (a.hup && d > -3) v = Math.min(v, W.v * 0.6); a.v += kl(v - a.v, -7 * dt, 3 * dt); a.s += a.v * dt; const qx = !a.hinter && d < 22 && d > -12 ? -1.05 : 1.7; a.x += kl(qx - a.x, -2.4 * dt, 2.4 * dt); a.brems = v < a.v - 0.3; if (d < -140) a.weg = true; }
  W.autos = W.autos.filter((a) => !a.weg && !(a.gegen && a.s < -10));
  return E;
}
const naechstes = (W, weit) => W.hind.some((h) => h.s1 + 2 > W.s && h.s0 - W.s < weit) || (W.id === 'links' && W.s > 40);
const neuAuto = (W, o) => { W.autos.push({ nr: W.nr++, x: 1.7, v: o.v0, farbe: W.nr % 7, typ: W.nr % 4, ...o }); };
function tuer(W, E, dt) {
  for (const p of W.park) { const d = p.s - W.s; if (Math.abs(d) < 2.4) { W.neben += dt; if (W.x > 2.3) W.nah += dt; } if (!p.geht) continue; if (!p.los && d < 1.2 + Math.max(2.5, W.v) * 1.85 && d > 0) { p.los = true; E.push({ art: 'tuer', s: p.s, x: 3.6 }); } if (p.los) { p.t += dt; p.auf = p.t < 4.5 ? Math.min(1, p.t / 0.42) : Math.max(0, 1 - (p.t - 4.5) / 0.6); } const q = d - 0.2; if (p.auf > 0.45 && W.x > TUERKANTE && q > -0.5 && q < 0.75) { if (W.v > 1.1) { p.geht = false; p.auf = 1; p.getroffen = true; stoss(W, E, 'tuerstoss', { s: p.s }); return; } W.v = 0; W.s = Math.min(W.s, p.s - 0.95); } }
  for (const h of W.hind) { const d = h.s0 - W.s; if (!h.auto && d < 40) { h.auto = true; neuAuto(W, { s: W.s - 21, v0: 8.4 }); } if (d < 26 && d > -4) ausscheren(W, h); if (d < 0.95 && W.s < h.s1 + 0.6 && W.x + 0.42 > h.x) { if (d > 0.3 && W.v > 2.2) { h.getroffen = true; stoss(W, E, 'hindernis', { h }); return; } if (d > -0.4) { W.v = 0; W.s = h.s0 - 0.95; } else W.x = h.x - 0.42; } if (W.s > h.s1 + 3 && !h.fertig) { h.fertig = true; E.push({ art: 'vorbei', schau: h.schau, hand: h.hand }); } }
  if (W.s > LAENGE.tuer) W.fertig = true;
}
// Gegenverkehr und Fußgänger an der Kreuzung: Ist der Bogen frei?
export function gegenNah(W) { return W.autos.find((a) => a.gegen && a.s - BLOCK < a.v * 2.5 && a.s - BLOCK > -7); }
export const fussNah = (W) => W.leg === 2 && W.fuss !== undefined && W.fuss > 0 && W.fuss < 1;
function links(W, E, dt) {
  const K = W.k[W.leg];
  if (K && !W.arc) { if (W.s > 28) ausscheren(W, K);
    if (W.leg > 0 && !K.auto && W.s > 26) { K.auto = true; neuAuto(W, { s: W.s - 20, v0: 8 }); }
    if (!K.plan && W.s > 50) { K.plan = true; for (const [dtt, v] of W.plan[W.leg]) { const an = (LINIE - W.s) / TEMPO + 0.3; neuAuto(W, { gegen: true, v, v0: v, s: BLOCK + v * (an + dtt), x: -1.75 }); } }
    if (W.leg === 2 && W.fuss === undefined && W.s > 72) W.fuss = 0.001; if (W.fuss > 0 && W.fuss < 1) W.fuss += dt / 7.5;
    if (W.s >= LINIE + 1.2) { if (K.mitte === null) { K.mitte = W.x < 1.25; if (!K.mitte) melde(W, E, 'rand'); } const a = gegenNah(W); if (a) { K.frei = false; W.s = LINIE + 1; stoss(W, E, 'gegen', { a }); return; } if (fussNah(W)) { K.frei = false; W.s = LINIE + 1; stoss(W, E, 'fuss'); return; } W.arc = { p: 0, x0: W.x, s0: W.s, l: 12.5 }; W.autos = W.autos.filter((q) => q.gegen); E.push({ art: 'bogen', schau: K.schau, hand: K.hand, mitte: K.mitte }); } }
  if (!K && W.s > LAENGE.links) W.fertig = true;
  if (W.leg !== W.altLeg) { W.altLeg = W.leg; W.autos = []; W.fuss = undefined; }
}
// Der Lkw biegt rechts ab: Weg p (m) → vorn s, quer x, Drehung w
export function lkwBogen(L) { const p = Math.max(0, L.bieg), R = 7.5, w = kl(p / R, 0, Math.PI / 2), r = Math.max(0, p - R * Math.PI / 2); return { s: L.sk - 2.2 + Math.sin(w) * R, x: L.x + (1 - Math.cos(w)) * R + r, w }; }
function lkw(W, E, dt) {
  for (const L of W.lkw) { if (L.weg) continue; const hin = L.sk - W.s;
    if (L.art === 'ueber' && !L.da) { if (hin < 50) { L.da = true; L.vorn = W.s - 9; L.v = 9.2; L.x = 0.9; E.push({ art: 'motor' }); } continue; }
    if (L.art === 'rot' && !L.gruen) { if (hin < 34) L.t += dt; if (L.t > 7.4) { L.gruen = true; L.hinten = W.s < L.vorn - LKW_L - 0.6; E.push({ art: 'gruen' }); } if (W.s > L.sk - 6.2 && !L.rotFall) { L.rotFall = true; W.rot++; W.s = L.sk - 6.2; W.v = 0; melde(W, E, 'rot'); } if (L.rotFall && !L.gruen && W.s > L.sk - 6.3) { W.s = L.sk - 6.3; W.v = 0; } }
    if (L.art === 'ueber' || L.gruen) { if (!L.dreh) { const ende = L.sk - 2.2, rest = ende - L.vorn, soll = Math.min(L.art === 'rot' ? 4 : 9.2, 3.6 + Math.max(0, rest) * 0.35); L.v += kl(soll - L.v, -5 * dt, 1.5 * dt); L.vorn += L.v * dt; L.x += kl(1.75 - L.x, -dt, dt) * (L.vorn - LKW_L > W.s + 2 || L.art === 'rot' ? 1 : 0); L.blinkt = L.blink && rest < 32; if (L.vorn >= ende) { L.dreh = true; if (L.hinten === null) L.hinten = W.s < L.vorn - LKW_L - 0.6; } } else { L.v += kl(3.6 - L.v, -4 * dt, dt); L.bieg += L.v * dt; L.blinkt = L.blink; if (L.bieg > 42) L.weg = true;
        if (L.bieg > 1.5 && L.bieg < 19 && W.s > L.sk - LKW_L - 1 + Math.min(7.5, L.bieg * 0.5) && W.s < L.sk + 7 && !L.fall) { L.fall = true; L.hinten = false; L.wo = [W.s - lkwBogen(L).s, W.x]; stoss(W, E, 'winkel', { L }); return; } if (L.bieg > 19 && !L.gut) { L.gut = true; if (!L.fall) E.push({ art: 'weg', hinten: L.hinten }); } } }
    // nicht hinten auffahren
    if (!L.dreh && W.x < 3.5 && W.s < L.vorn - LKW_L + 1 && W.s > L.vorn - LKW_L - 1.6) { const s = L.vorn - LKW_L - 1.6; W.s = Math.min(W.s, Math.max(s, W.s - 2 * dt)); W.v = Math.min(W.v, L.v); } if (!L.dreh && W.s > L.vorn - LKW_L - 0.6 && W.s < L.vorn + 1 && W.x < 3.45) W.x = 3.45; }
  if (W.s > LAENGE.lkw) W.fertig = true;
}
// Nach einem Halt geht es an sicherer Stelle weiter
export function weiter(W) { const a = W.halt; W.halt = null; W.v = 0; if (a === 'tuerstoss') { for (const p of W.park) if (p.getroffen) { p.getroffen = false; p.los = true; p.t = 4.5; W.s = p.s + 1.4; W.x = 2; } } if (a === 'hindernis') { const h = W.hind.find((q) => q.getroffen); h.getroffen = false; W.s = h.s0 - 8; } if (a === 'gegen' || a === 'fuss') { W.s = LINIE - 1.6; W.x = Math.min(W.x, 1); } if (a === 'winkel') { const L = W.lkw.find((q) => q.fall && !q.weg); if (L) { L.weg = true; W.s = L.sk - 9; } } }
export function punkte(W, gefunden = 0) { const f = W.faelle;
  if (W.id === 'tuer') return [!f.tuerstoss && W.nah / Math.max(0.1, W.neben) < 0.25, !f.hupe && W.hind.every((h) => h.schau), !f.hindernis && W.hind.every((h) => h.hand)];
  if (W.id === 'links') return [!f.hupe && W.k.every((k) => k.schau), W.k.every((k) => k.hand && k.mitte), !f.gegen && !f.fuss];
  return [!f.winkel, !f.rot && W.lkw.every((l) => l.hinten), gefunden >= 3]; }
// ===== Vom Fahrersitz aus: Ist das Rad zu sehen? (x rechts, z nach hinten, vorn = 0)
export const AUGE = { x: -0.62, y: 2.85, z: 1.15 }, KABINE = { b: 1.25, l: LKW_L, unten: 2.35, seite: 2.2 };
export function sieht(x, z) { const b = KABINE.b, zielH = 1.7; if (z < 0) { const k = (AUGE.z - z) / AUGE.z; return AUGE.y - (AUGE.y - KABINE.unten) * k <= zielH ? 'fenster' : ''; }
  if (z <= LKW_L && Math.abs(x) < b) return 'drin'; if (x > b && z < 1.9) { const k = (x - AUGE.x) / (b - AUGE.x); return AUGE.y - (AUGE.y - KABINE.seite) * k <= zielH ? 'fenster' : ''; } if (x < -b && z < 1.9) { const k = (-x + AUGE.x) / (b + AUGE.x); return AUGE.y - (AUGE.y - KABINE.seite) * k <= zielH ? 'fenster' : ''; }
  const ab = Math.abs(x) - b; if (z > 2.9 && ab > 0 && ab < 0.25 + (z - 1.2) * 0.3) return 'spiegel'; return ''; }
export const zone = (x, z) => (sieht(x, z) ? '' : z < 0 && Math.abs(x) < 1.9 ? 'vorn' : z > LKW_L && Math.abs(x) <= 1.3 ? 'hinten' : x > 0 && z >= 0 && z < 3.2 ? 'neben' : '');
