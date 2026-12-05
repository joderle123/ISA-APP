// Funkenreich: Boss-Baukasten (Etappe A, WELT.md §4). Angekündigte Angriffe (Kreis, Linie, Kegel oder Ring rot am Boden,
// danach der Einschlag), Phasen nach Leben, Schild-Phasen (erst Objekte zerstören), Helfer, Wut-Timer, Netzfelder und der
// Weltboss mit Ankündigung. Daten der Bosse: inhalt/monster.js (BOSSE), Weltboss: inhalt/karten.js (WELTBOSS).
import { BOSSE, MONSTER, WELTBOSS, GEBIETE } from './daten.js';
import { S, neuesMonster, schadeHeld, monsterSchuss } from './spiel.js';
import { istFest } from './welt.js';
import { explosion, ring, ruck, fx, zahl, blitz, funke, FN } from './effekte.js';
import { rnd } from './zufall.js';

export const WARN = [];   // angekündigte Angriffe
export const NETZE = [];  // Netzfelder am Boden (verlangsamen)
export function warnung(o) { const w = Object.assign({ t: 0, dauer: 1, schaden: 0, farbe: '255,60,40', form: 'kreis', art: '' }, o); WARN.push(w); return w; }
export function bossLeeren() { WARN.length = 0; NETZE.length = 0; }
const PI2 = Math.PI * 2;
// Liegt der Punkt (Radius rr) in der Fläche der Warnung?
export function drin(w, x, y, rr) {
  rr = rr || 0; const dx = x - w.x, dy = y - w.y;
  if (w.form === 'kreis') return Math.hypot(dx, dy) <= w.r + rr;
  if (w.form === 'ring') { const d = Math.hypot(dx, dy); return d >= w.r0 - rr && d <= w.r + rr; }
  if (w.form === 'linie') { const c = Math.cos(w.w), s = Math.sin(w.w), l = dx * c + dy * s, q = -dx * s + dy * c; return l >= -rr && l <= w.laenge + rr && Math.abs(q) <= w.breite / 2 + rr; }
  if (w.form === 'kegel') { const d = Math.hypot(dx, dy); if (d > w.laenge + rr) return false; let a = Math.atan2(dy, dx) - w.w; while (a > Math.PI) a -= PI2; while (a < -Math.PI) a += PI2; return Math.abs(a) <= w.halb || d < 0.35 + rr; }
  return false;
}
function einschlag(w) {
  const h = S.held;
  const q = w.quelle;
  if (w.art === 'sprung' && q && !q.tot && !istFest(S.karte, w.x, w.y)) { q.x = w.x; q.y = w.y; q.unsichtbar = 0; }
  if (w.art === 'ansturm' && q && !q.tot) { const c = Math.cos(w.w), s = Math.sin(w.w); let d = 0; while (d < w.laenge - 0.5 && !istFest(S.karte, q.x + c * 0.4, q.y + s * 0.4)) { q.x += c * 0.25; q.y += s * 0.25; d += 0.25; if (d % 1 < 0.25) explosion(q.x, q.y, 3, FN.grau, 2, 0.1, 0.4); } }
  // Wirkung sichtbar machen
  const F = { stampfer: FN.orange, fels: FN.grau, frost: FN.eis, feuer: FN.orange, lava: FN.rot, schatten: FN.lila, netz: FN.weiss, sprung: FN.grau, erde: FN.grau }[w.art] || FN.weiss;
  if (w.form === 'kreis') {
    explosion(w.x, w.y, Math.round(10 + w.r * 8), F, 4, 0.12, 0.6); ring(w.x, w.y, w.r, 'rgb(' + w.farbe + ')', 0.35, 0.18);
    if (w.art === 'feuer') fx('explosion', w.x, w.y - 0.4, { s: 0.5 + w.r * 0.3, dauer: 0.5 });
    else if (w.art === 'fels' || w.art === 'stampfer' || w.art === 'sprung') { fx('rauch', w.x, w.y - 0.3, { s: 0.6 + w.r * 0.35, dauer: 0.6, add: false }); if (w.art === 'fels') fx('erdstacheln', w.x, w.y - 0.45, { s: 0.9, dauer: 0.45, add: false }); }
    else if (w.art === 'schatten') fx('magie', w.x, w.y - 0.4, { s: 1 + w.r * 0.4, dauer: 0.45 });
    else if (w.art === 'netz') NETZE.push({ x: w.x, y: w.y, r: w.r, t: 8 });
    ruck(w.art === 'stampfer' || w.art === 'sprung' ? 0.4 : 0.15);
  } else if (w.form === 'linie' || w.form === 'kegel') {
    const n = Math.round((w.laenge || 6) / 0.9);
    for (let i = 1; i <= n; i++) {
      const d = i * 0.9, x = w.x + Math.cos(w.w) * d, y = w.y + Math.sin(w.w) * d;
      if (w.art === 'frost') { if (i % 2) fx('eiszapfen', x, y - 0.3, { s: 0.7, dauer: 0.35, w: w.w }); funke(x, y, 0, 0, 0.6, 0.12, FN.eis, 2, 0.3); }
      else if (w.art === 'erde') { if (i % 2) fx('erdstacheln', x, y - 0.45, { s: 0.85, dauer: 0.5, add: false }); }
      else if (w.art === 'feuer') { for (let k = -1; k <= 1; k++) funke(x + Math.cos(w.w + 1.57) * k * d * 0.3, y + Math.sin(w.w + 1.57) * k * d * 0.3, 0, 0, 0.5, 0.16, FN.orange, 2, 0.3); if (i === 1) fx('feuerschlund', w.x + Math.cos(w.w) * 2.5, w.y + Math.sin(w.w) * 2.5 - 0.5, { s: 1.2, dauer: 0.5, w: w.w }); }
      else explosion(x, y, 4, F, 2, 0.1, 0.4);
    }
    ruck(0.2);
  } else if (w.form === 'ring') {
    for (let i = 0; i < 40; i++) { const a = i / 40 * PI2, r = w.r0 + Math.random() * (w.r - w.r0); funke(w.x + Math.cos(a) * r, w.y + Math.sin(a) * r, 0, 0, 0.8, 0.16, i % 2 ? FN.rot : FN.orange, 2, 0.2); }
    ruck(0.3); blitz('255,90,20', 0.25);
  }
  S.ton(w.art === 'frost' ? 'zauber' : 'stampf');
  if (h.tot || !drin(w, h.x, h.y, h.r * 0.5)) return;
  if (w.art === 'netz') h.langsam = Math.max(h.langsam || 0, 2.5);
  schadeHeld(w.schaden, q && !q.tot ? q : null);
}

const winkelZu = (m, h) => Math.atan2(h.y - m.y, h.x - m.x);
const ANGRIFF = {
  stampfer: (m) => { warnung({ form: 'kreis', x: m.x, y: m.y, r: 2.9, dauer: 1.0, schaden: m.schaden * 1.6, quelle: m, art: 'stampfer' }); return 1.0; },
  felswurf: (m, h) => { for (let i = 0; i < 3; i++) warnung({ form: 'kreis', x: h.x + (i ? (Math.random() - 0.5) * 3.4 : 0), y: h.y + (i ? (Math.random() - 0.5) * 2.6 : 0), r: 1.25, dauer: 1.15 + i * 0.18, schaden: m.schaden * 1.2, quelle: m, art: 'fels' }); return 0.6; },
  frostlinie: (m, h) => { warnung({ form: 'linie', x: m.x, y: m.y, w: winkelZu(m, h), laenge: 11, breite: 1.4, dauer: 0.95, schaden: m.schaden * 1.4, quelle: m, art: 'frost', farbe: '120,190,255' }); return 0.9; },
  frostkreuz: (m) => { const a0 = Math.random() * 0.8; for (let k = 0; k < 4; k++) warnung({ form: 'linie', x: m.x, y: m.y, w: a0 + k * Math.PI / 2, laenge: 10, breite: 1.3, dauer: 1.2, schaden: m.schaden * 1.5, quelle: m, art: 'frost', farbe: '120,190,255' }); return 1.1; },
  salve: (m, h) => { const a = winkelZu(m, h); for (let i = -2; i <= 2; i++) monsterSchuss(m, a + i * 0.22, 0.7); return 0.4; },
  giftspucke: (m, h) => { const a = winkelZu(m, h); for (let i = -1; i <= 1; i++) monsterSchuss(m, a + i * 0.25, 0.8); return 0.4; },
  fluesterkreis: (m, h) => { warnung({ form: 'kreis', x: h.x, y: h.y, r: 1.9, dauer: 1.0, schaden: m.schaden * 1.3, quelle: m, art: 'schatten', farbe: '170,70,255' }); return 0.5; },
  schattenkegel: (m, h) => { warnung({ form: 'kegel', x: m.x, y: m.y, w: winkelZu(m, h), halb: 0.6, laenge: 6.5, dauer: 0.95, schaden: m.schaden * 1.5, quelle: m, art: 'schatten', farbe: '170,70,255' }); return 0.9; },
  feueratem: (m, h) => { warnung({ form: 'kegel', x: m.x, y: m.y, w: winkelZu(m, h), halb: 0.5, laenge: 7.5, dauer: 1.0, schaden: m.schaden * 1.8, quelle: m, art: 'feuer' }); return 1.0; },
  feuerregen: (m, h) => { const n = m.flug > 0 ? 3 : 5; for (let i = 0; i < n; i++) warnung({ form: 'kreis', x: h.x + (i ? (Math.random() - 0.5) * 5 : 0), y: h.y + (i ? (Math.random() - 0.5) * 3.6 : 0), r: 1.35, dauer: 1.1 + i * 0.12, schaden: m.schaden * 1.3, quelle: m, art: 'feuer' }); return 0.5; },
  lavaring: (m) => { warnung({ form: 'ring', x: m.x, y: m.y, r0: 2.6, r: 9, dauer: 1.7, schaden: m.schaden * 1.7, quelle: m, art: 'lava', farbe: '255,110,20' }); return 1.6; },
  netzfeld: (m, h) => { for (let i = 0; i < 2; i++) warnung({ form: 'kreis', x: h.x + (i ? (Math.random() - 0.5) * 4 : 0), y: h.y + (i ? (Math.random() - 0.5) * 3 : 0), r: 1.7, dauer: 0.85, schaden: m.schaden * 0.5, quelle: m, art: 'netz', farbe: '235,235,255' }); return 0.6; },
  eier: (m) => { legeObjekte(m, 'ei', 2 + (Math.random() < 0.5 ? 1 : 0), 0.035, { schluepft: 9, wird: 'spinneSprung' }, false); S.aus('meldung', { text: 'Vexa legt Eier! Zerstöre sie.', farbe: '#e0e0ff' }); return 0.8; },
  sprung: (m, h) => { warnung({ form: 'kreis', x: h.x, y: h.y, r: 2.1, dauer: 1.1, schaden: m.schaden * 1.7, quelle: m, art: 'sprung' }); m.unsichtbar = 1.1; return 1.2; },
  ansturm: (m, h) => { warnung({ form: 'linie', x: m.x, y: m.y, w: winkelZu(m, h), laenge: 7.5, breite: 1.7, dauer: 0.95, schaden: m.schaden * 1.5, quelle: m, art: 'ansturm' }); return 1.1; },
  erdriss: (m, h) => { warnung({ form: 'linie', x: m.x, y: m.y, w: winkelZu(m, h), laenge: 10, breite: 1.6, dauer: 1.0, schaden: m.schaden * 1.6, quelle: m, art: 'erde', farbe: '255,150,60' }); return 0.9; },
};
// Objekte um den Boss (Kristalle, Eier): Schild = Boss unverwundbar, bis alle zerstört sind
function legeObjekte(m, id, n, lebenAnteil, extra, schild) {
  const liste = [];
  for (let i = 0; i < n; i++) {
    let x = m.x, y = m.y;
    for (let v = 0; v < 12; v++) { const a = i / n * PI2 + v * 0.4 + Math.random() * 0.3, r = 2.6 + Math.random() * 1.2; x = m.x + Math.cos(a) * r; y = m.y + Math.sin(a) * r; if (!istFest(S.karte, x, y)) break; }
    const o = neuesMonster(id, x, y, m.l);
    o.leben = o.max = Math.max(8, Math.round(m.max * lebenAnteil)); o.wach = true; o.erscheinen = 0.4; o.r = 0.35;
    Object.assign(o, extra || {}); if (o.schluepft) o.schluepftMax = o.schluepft;
    liste.push(o);
    fx('glanz', x, y - 0.4, { s: 0.8, dauer: 0.5 });
  }
  if (schild) { m.schildObjekte = liste; m.unverwundbar = true; }
  return liste;
}
function ruf(m, id, n) {
  for (let i = 0; i < n; i++) {
    const a = i / n * PI2 + Math.random() * 0.5, x = m.x + Math.cos(a) * 2.2, y = m.y + Math.sin(a) * 2.2;
    if (istFest(S.karte, x, y)) continue;
    const o = neuesMonster(id, x, y, Math.max(1, m.l - 3)); o.wach = true; o.helfer = true;
  }
  ring(m.x, m.y, 2.5, '#c77dff', 0.6);
}
function phaseStart(m, P) {
  if (P.text) S.aus('banner', { titel: m.name, unter: P.text, farbe: '#ffb0a0' });
  if (P.helfer) ruf(m, P.helfer.id, P.helfer.n);
  if (P.schild) legeObjekte(m, P.schild.id, P.schild.n, P.schild.leben, P.schild.schluepft ? { schluepft: P.schild.schluepft, wird: P.schild.wird } : null, true);
  if (P.flug) { m.flug = P.flug; m.unverwundbar = true; }
  if (P.dunkel) S.karte.dunkel = Math.min(0.95, (S.karte.dunkel || 0) + P.dunkel);
  m.acd = {}; for (const [n] of P.angriffe) m.acd[n] = 1 + Math.random() * 1.5;
  blitz('255,120,80', 0.3); ruck(0.3); S.ton('boss');
}
// KI eines Bosses mit Phasen. Rückgabe true = Boss ist beschäftigt (nicht laufen, kein Nahkampf)
export function bossKI(m, dt, dist) {
  const B = BOSSE[m.id]; if (!B) return false;
  const h = S.held;
  if (m.phaseNr == null) { m.phaseNr = 0; m.kampfT = 0; m.busy = 0; m.acd = {}; for (const [n] of B.phasen[0].angriffe) m.acd[n] = 2 + Math.random(); }
  m.kampfT += dt;
  while (m.phaseNr + 1 < B.phasen.length && m.leben / m.max <= B.phasen[m.phaseNr + 1].ab && !m.flug) { m.phaseNr++; phaseStart(m, B.phasen[m.phaseNr]); }
  const P = B.phasen[m.phaseNr];
  if (m.schildObjekte) {
    if (m.schildObjekte.every((o) => o.tot)) { m.schildObjekte = null; m.unverwundbar = !!m.flug; S.aus('meldung', { text: m.name + ' ist wieder verwundbar!', farbe: '#ffd23f', gross: true }); ruck(0.3); }
  }
  if (m.flug > 0) { m.flug -= dt; if (m.flug <= 0) { m.flug = 0; m.unverwundbar = !!m.schildObjekte; ring(m.x, m.y, 3, '#ff9a40', 0.5, 0.25); explosion(m.x, m.y, 40, FN.orange, 6, 0.14, 0.8); ruck(0.5); S.aus('meldung', { text: m.name + ' landet!', farbe: '#ff9a5a' }); } }
  if (!m.wut && B.wut && m.kampfT > B.wut) { m.wut = true; m.zorn = true; m.schaden *= 1.5; S.aus('banner', { titel: m.name + ' rast vor Wut!', unter: 'Schneller und stärker. Besiege den Boss schnell!', farbe: '#ff6a4a' }); blitz('255,40,40', 0.5); }
  if (B.ecke && S.karte.bossRaum) {
    const r = S.karte.bossRaum, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const ecke = Math.abs(h.x - cx) > r.w / 2 - 1.8 && Math.abs(h.y - cy) > r.h / 2 - 1.8;
    if (ecke && !m.ecke) S.aus('meldung', { text: 'Allein in der Ecke wird der Flüsterschatten stärker. Geh zur Mitte!', farbe: '#d9a0ff', gross: true });
    m.ecke = ecke; m.eckeT = (m.eckeT || 0) + (ecke ? dt : 0);
    if (ecke && m.eckeT > 4) { m.eckeT = 0; ruf(m, 'schemen', 1); }
  }
  if (m.busy > 0) { m.busy -= dt; return true; }
  for (const [n, cd] of P.angriffe) {
    m.acd[n] = (m.acd[n] == null ? cd : m.acd[n]) - dt;
    if (m.acd[n] > 0) continue;
    if ((n === 'stampfer' && dist > 4.5) || (dist > 11 && n !== 'feuerregen')) continue;
    m.acd[n] = cd * (m.wut ? 0.7 : 1);
    m.busy = ANGRIFF[n](m, h) || 0.5; m.zustand = 'jagd';
    return true;
  }
  return !!m.flug;
}
export function eckeMal(m) { return m.ecke ? 1.4 : 1; }

// Zeitschritt: Warnungen, Netzfelder, Eier
export function bossSchritt(dt) {
  const h = S.held;
  for (let i = WARN.length - 1; i >= 0; i--) { const w = WARN[i]; w.t += dt; if (w.t >= w.dauer) { WARN.splice(i, 1); einschlag(w); } }
  let imNetz = false;
  for (let i = NETZE.length - 1; i >= 0; i--) { const n = NETZE[i]; n.t -= dt; if (n.t <= 0) NETZE.splice(i, 1); else if (Math.hypot(h.x - n.x, h.y - n.y) < n.r) imNetz = true; }
  if (imNetz) h.langsam = Math.max(h.langsam || 0, 0.3);
  for (const m of S.monster) {
    if (m.tot || !m.schluepft) continue;
    m.schluepft -= dt;
    if (m.schluepft <= 0) {
      m.tot = 0.0001; m.leben = 0; explosion(m.x, m.y, 14, FN.weiss, 3, 0.1, 0.5);
      const o = neuesMonster(m.wird || 'spinneSprung', m.x, m.y, Math.max(1, m.l - 4)); o.wach = true; o.helfer = true;
      S.aus('meldung', { text: 'Ein Ei ist geschlüpft!', farbe: '#ff9a9a' });
    }
  }
}

// ---------- Weltboss ----------
const minuten = () => (WELTBOSS.ab[0] + Math.random() * (WELTBOSS.ab[1] - WELTBOSS.ab[0])) * 60;
export function weltbossStand(h) { if (!h.weltboss) h.weltboss = { naechste: (h.spielzeit || 0) + minuten(), aktivBis: 0, angekuendigt: false, besiegt: 0 }; return h.weltboss; }
export function weltSchritt(dt) {
  const h = S.held; if (!h || h.klasse === 'neuling') return;
  const wb = weltbossStand(h);
  if (wb.aktivBis) {
    if (h.spielzeit > wb.aktivBis) { wb.aktivBis = 0; wb.naechste = h.spielzeit + minuten(); S.aus('meldung', { text: MONSTER[WELTBOSS.monster].name + ' ist wieder eingeschlafen.', farbe: '#d9dde6' }); entferneWeltboss(); }
    else if (S.gebiet === WELTBOSS.karte && !S.uebergang) weltbossSetzen();
    return;
  }
  if (!wb.angekuendigt && h.spielzeit >= wb.naechste - WELTBOSS.ankuendigung) { wb.angekuendigt = true; S.aus('banner', { titel: 'Ein Beben!', unter: WELTBOSS.text, farbe: '#ffb070' }); S.ton('boss'); }
  if (h.spielzeit >= wb.naechste) {
    wb.aktivBis = h.spielzeit + WELTBOSS.bleibt; wb.angekuendigt = false;
    S.aus('banner', { titel: 'Weltboss!', unter: WELTBOSS.da, farbe: '#ff9a5a' }); S.ton('boss');
    if (S.gebiet === WELTBOSS.karte) weltbossSetzen();
  }
}
function weltbossSetzen() {
  if (S.monster.some((m) => m.weltboss && !m.tot)) return;
  const k = S.karte, h = S.held;
  const orte = k.spawns.filter((s) => Math.hypot(s.x - h.x, s.y - h.y) > 12);
  const p = orte.length ? orte[(rnd.next() * orte.length) | 0] : k.spawns[0]; if (!p) return;
  const m = neuesMonster(WELTBOSS.monster, p.x, p.y, MONSTER[WELTBOSS.monster].l); m.weltboss = true; m.r = 0.55; m.erscheinen = 0.5;
  ring(p.x, p.y, 3, '#ffb070', 0.8, 0.3); explosion(p.x, p.y, 40, FN.orange, 5, 0.14, 0.9);
}
function entferneWeltboss() { for (const m of S.monster) if (m.weltboss) { m.tot = 0.0001; } }
export function weltbossBesiegt() { const h = S.held, wb = weltbossStand(h); wb.aktivBis = 0; wb.besiegt = (wb.besiegt || 0) + 1; wb.naechste = h.spielzeit + minuten(); }
export const weltbossKarte = () => GEBIETE[WELTBOSS.karte];
void zahl;
