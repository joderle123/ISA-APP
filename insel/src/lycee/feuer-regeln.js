// 🔥 „Feuer!“: Regeln ohne Grafik. Drei Lagen in derselben Wohnung. Rausgehen und 112 anrufen ist in jeder Lage erlaubt und nie falsch.
// pfanne: Fett brennt (Deckel von der Seite, Platte aus, abwarten; Wasser = Stichflamme) · korb: Papierkorb (Löscher: Abstand, unten hinein, Glut beobachten) · rauch: nachts Rauch im Flur (fühlen, unten bleiben, Türen zu)
export const LAGEN = {
  pfanne: { sy: '🍳', titel: 'Die Pfanne brennt', text: 'Fett auf dem Herd hat Feuer gefangen.' },
  korb: { sy: '🗑️', titel: 'Der Papierkorb brennt', text: 'Du hast einen Feuerlöscher.' },
  rauch: { sy: '🌙', titel: 'Nachts piept der Melder', text: 'Es riecht nach Rauch. Alles ist dunkel.' },
};
const k01 = (x) => Math.max(0, Math.min(1, x));
// ---------- Pfanne. Lage der Dinge in Metern: z = entlang der Arbeitsplatte, y = Höhe. Deckel und Hand verbrennen sich über der Flamme.
export const PFANNE = { z: -0.86, x: 3.58, r: 0.14, rand: 0.975 };
export function neuePfanne() { return { art: 'pfanne', t: 0, k: 0.3, platte: 1, zu: 0, hitze: 1, heiss: 0, gewischt: 0, boom: 0, fertig: null, m: { verbrannt: 0, wasser: 0, tuch: 0, frueh: 0, wartet: 0 } }; }
// griff: null oder { ding: 'deckel'|'wasser'|'tuch', z, y }. Gibt Ereignisse zurück: 'heiss', 'drauf', 'boom', 'tuch', 'kalt', 'dach'
export function pfanneSchritt(F, griff, dt) {
  const aus = []; if (F.fertig) return aus; F.t += dt;
  if (F.zu) { F.k = Math.max(0, F.k - dt * 1.1); if (F.platte <= 0) { const a = F.hitze; F.hitze = Math.max(0, F.hitze - dt / 9); if (a > 0.12 && F.hitze <= 0.12) aus.push('kalt'); } else F.hitze = Math.min(1, F.hitze + dt / 12); }
  else { F.k = Math.min(1.25, F.k + dt * (F.platte ? 0.02 : 0.008)); if (F.k > 1.05) { aus.push('dach'); F.fertig = { wie: 'dach', sterne: 0 }; } }
  if (griff && !F.zu) { const d = Math.abs(griff.z - PFANNE.z), h = griff.y - PFANNE.rand;
    if (d < PFANNE.r + 0.05 && h > 0.16) { F.heiss += dt; if (F.heiss > 0.3) { F.heiss = 0; F.m.verbrannt++; aus.push('heiss'); } } else F.heiss = Math.max(0, F.heiss - dt);
    if (griff.ding === 'wasser' && d < PFANNE.r + 0.08) { F.m.wasser++; F.boom = 1; F.fertig = { wie: 'wasser', sterne: 0 }; aus.push('boom'); }
    else if (griff.ding === 'tuch' && d < PFANNE.r + 0.04 && h < 0.3) { F.m.tuch++; F.k = Math.min(1, F.k + 0.28); aus.push('tuch'); }
    else if (griff.ding === 'deckel' && d < 0.055 && h < 0.07) { F.zu = 1; aus.push('drauf'); } }
  return aus;
}
export function deckelAb(F) { if (!F.zu) return ''; if (F.hitze > 0.12) { F.zu = 0; F.m.frueh++; F.k = 0.34; return 'wieder'; } F.fertig = { wie: 'aus', sterne: F.m.frueh + F.m.tuch ? 1 : F.m.verbrannt ? 2 : 3 }; return 'aus'; }
// ---------- Papierkorb: Nester mit Wärme h (0…1) und Glut g. Nur wer die Glut trifft, löscht; die Flamme selbst ist Luft.
export const NESTER = [ { n: 'papier', x: 1.72, y: 0.02, z: -1.72, b: 0.17 }, { n: 'korb', x: 2.0, y: 0.1, z: -2.1, b: 0.2 }, { n: 'karton', x: 2.48, y: 0.08, z: -2.3, b: 0.24 }, { n: 'vorhangU', x: 2.66, y: 0.35, z: -2.86, b: 0.16 }, { n: 'vorhangO', x: 2.66, y: 1.35, z: -2.86, b: 0.18 } ];
const NACHBAR = [[1], [0, 2], [1, 3], [2, 4], [3]];
export const PULVER = 13;
export function neuerKorb() { return { art: 'korb', t: 0, n: NESTER.map((_, i) => ({ h: [0.28, 0.6, 0.12, 0, 0][i], g: 1, aus: 0 })), pulver: PULVER, stift: 0, fertig: null, ruhe: 0, m: { nah: 0, weit: 0, flamme: 0, wieder: 0 } }; }
const ab = (a, b, n) => Math.hypot(a.x - n.x, (a.y - n.y) * b, a.z - n.z);
// strahl: null oder { treff: {x,y,z}, weite } (Abstand der Person zum Feuer). Ereignisse: 'weit', 'nah', 'flamme', 'wieder', 'leer', 'dach', 'aus'
export function korbSchritt(F, strahl, dt) {
  const aus = []; if (F.fertig) return aus; F.t += dt; const sp = strahl && F.stift && F.pulver > 0; if (sp) { const a = F.pulver; F.pulver = Math.max(0, a - dt); if (!F.pulver) aus.push('leer'); }
  const kraft = sp ? k01((3.3 - strahl.weite) / 0.7) : 0; if (sp && kraft < 0.25) { F.m.weit += dt; if (!F.w1 && F.m.weit > 0.7) { F.w1 = 1; aus.push('weit'); } } if (sp && strahl.weite < 1.25) { F.m.nah += dt; if (!F.w2 && F.m.nah > 0.35) { F.w2 = 1; aus.push('nah'); } }
  let oben = 0; F.n.forEach((n, i) => { const o = NESTER[i], trifft = sp ? k01(1.5 - ab(strahl.treff, 1, o) / (o.b * 1.9)) : 0;
    if (sp && trifft < 0.05 && n.h > 0.2 && Math.hypot(strahl.treff.x - o.x, strahl.treff.z - o.z) < 0.9 && strahl.treff.y > o.y + 0.45) oben = 1;
    if (trifft > 0) { n.h = Math.max(0, n.h - dt * 0.75 * trifft * kraft); if (n.h <= 0) n.g = Math.max(0, n.g - dt * 0.8 * trifft * kraft); n.aus = 0; }
    else if (n.h > 0) n.h = Math.min(1, n.h + dt * (0.018 + 0.05 * n.h)); else if (n.g > 0 && n.war) { n.aus += dt; if (n.aus > 3.2 + i * 0.5) { n.h = 0.22; n.aus = 0; F.m.wieder++; aus.push('wieder'); } }
    if (n.h > 0.1) n.war = 1; if (n.h > 0.62) for (const j of NACHBAR[i]) { const q = F.n[j]; if (q.h <= 0 && q.g > 0.25) q.h = Math.min(0.1, (q.an = (q.an || 0) + dt * 0.03)); if (q.h > 0) q.h = Math.min(1, q.h + dt * 0.02); } if (sp && strahl.weite < 1.25 && n.h > 0) n.h = Math.min(1, n.h + dt * 0.12); });
  if (oben) { F.m.flamme += dt; if (!F.w3 && F.m.flamme > 0.8) { F.w3 = 1; aus.push('flamme'); } }
  const summe = F.n.reduce((a, n) => a + n.h, 0); F.summe = summe; if (summe > 3.5) { F.fertig = { wie: 'dach', sterne: 0 }; aus.push('dach'); } const glut = F.n.some((n) => n.war && n.g > 0.02);
  if (summe <= 0 && !glut) { F.ruhe += dt; if (F.ruhe > 0.9) { F.fertig = { wie: 'aus', sterne: F.pulver / PULVER > 0.28 && F.m.nah < 0.6 && !F.m.wieder ? 3 : F.pulver / PULVER > 0.1 ? 2 : 1 }; aus.push('aus'); } } else F.ruhe = 0;
  return aus;
}
// ---------- Rauch: Luft reicht nur, solange die Augen unter der Rauchschicht sind. warm = Feuer direkt vor der Schlafzimmertür → im Zimmer bleiben
export function neuerRauch(z = Math.random, warm) { return { art: 'rauch', t: 0, warm: warm ?? z() < 0.5, luft: 1, hoch: 1.5, unten: 0, gefuehlt: 0, offen: 0, kueche: 0, haus: 0, spalt: 0, fenster: 0, anruf: 0, draussen: 0, fertig: null, m: { aufgerissen: 0, husten: 0, tiefste: 1 } }; }
// Rauch steht im Flur; ins Schlafzimmer zieht er, sobald die Tür offen ist oder (langsam) durch den Spalt
export const rauchHoehe = (F, raum) => raum === 'schlaf' && !F.offen ? Math.max(0.9, 2.5 - (F.spalt ? 0.1 : 0.03 * F.t) + (F.fenster ? 0.4 : 0)) : raum === 'draussen' ? 3 : F.hoch;
export function rauchSchritt(F, ort, dt) {
  const aus = []; if (F.fertig) return aus; F.t += dt; if (F.offen) F.hoch = Math.max(0.62, F.hoch - dt * (F.kueche ? 0.004 : 0.016)); const im = ort.auge > rauchHoehe(F, ort.raum) - 0.05;
  if (im) { F.luft = Math.max(0, F.luft - dt / 7); F.hus = (F.hus || 0) - dt; if (F.hus <= 0) { F.hus = 2.1; F.m.husten++; aus.push('husten'); } } else F.luft = Math.min(1, F.luft + dt / 16); F.m.tiefste = Math.min(F.m.tiefste, F.luft); if (F.luft <= 0) { F.fertig = { wie: 'luft', sterne: 0 }; aus.push('luft'); }
  if (F.warm && F.offen && !F.fertig) { F.m.aufgerissen += dt; if (F.m.aufgerissen > 2.6) { F.fertig = { wie: 'flammen', sterne: 0 }; aus.push('flammen'); } }
  return aus;
}
export function rauchEnde(F) { if (F.fertig) return true; if (F.warm) { if (!(F.spalt && F.fenster && F.anruf) || F.offen) return false; F.fertig = { wie: 'gerettet', sterne: F.gefuehlt ? 3 : 2 }; return true; } if (!(F.draussen && F.haus && F.anruf)) return false; F.fertig = { wie: 'draussen', sterne: F.gefuehlt && F.m.tiefste > 0.45 ? 3 : 2 }; return true; }
export const raus = (F) => { F.fertig = { wie: 'raus', sterne: 2 }; };
