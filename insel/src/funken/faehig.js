// Funkenreich: Fertigkeitenbaum und Fertigkeiten (Etappe A). Punkte verteilen, Leiste mit 4 Plätzen, Umverteilen beim Meister,
// und was jede aktive Fertigkeit tut (jede sieht anders aus: LPC-Bewegung + Effekte aus lpc/fx). Werte stehen in inhalt/fertigkeiten.js.
import { FERTIGKEITEN, KLASSEN_BAUM, ZEILE_LEVEL, LEVEL_JE_STUFE, MAX_STUFE, LEISTE_PLAETZE, UMVERTEILEN_GOLD } from './inhalt/fertigkeiten.js';
import { KOMPASS } from './daten.js';
import { S, wurf, schadeMonster, sucheZiel, gegnerIn } from './spiel.js';
import { bewege, istFest } from './welt.js';
import { stoss } from './kompass.js';
import { funke, explosion, zahl, bogen, ring, ruck, fx, blitzLinie, FN } from './effekte.js';

export { FERTIGKEITEN, KLASSEN_BAUM, MAX_STUFE, LEISTE_PLAETZE };
export const stufeVon = (h, id) => (h.fert && h.fert[id]) || 0;
// Wert einer Fertigkeit für eine Stufe (1–5); ohne Stufe: die gelernte
export function wert(id, name, stufe) { const f = FERTIGKEITEN[id], s = Math.max(1, Math.min(MAX_STUFE, stufe || stufeVon(S.held, id) || 1)); return f.werte[name][s - 1]; }
export function fertText(id, stufe) { const f = FERTIGKEITEN[id]; return f.text.replace(/\{(\w+)\}/g, (m, n) => { const v = f.werte[n][Math.max(1, Math.min(MAX_STUFE, stufe)) - 1]; return String(v).replace('.', ','); }); }
export const levelFuer = (id, stufe) => ZEILE_LEVEL[FERTIGKEITEN[id].pos[1]] + LEVEL_JE_STUFE * (stufe - 1);
export function kannLernen(h, id) {
  const f = FERTIGKEITEN[id], s = stufeVon(h, id);
  if (!f || f.klasse !== h.klasse) return { ok: false, grund: 'Nicht für deine Klasse.' };
  if (s >= MAX_STUFE) return { ok: false, grund: 'Höchste Stufe erreicht.' };
  for (const [v, n] of f.vor) if (stufeVon(h, v) < n) return { ok: false, grund: 'Braucht ' + FERTIGKEITEN[v].name + ' Stufe ' + n + '.' };
  const lv = levelFuer(id, s + 1); if (h.level < lv) return { ok: false, grund: 'Stufe ' + (s + 1) + ' ab Level ' + lv + '.' };
  if (!(h.sp > 0)) return { ok: false, grund: 'Du hast keine Fertigkeitspunkte.' };
  return { ok: true, grund: '' };
}
export function fertLernen(id) {
  const h = S.held, k = kannLernen(h, id); if (!k.ok) return false;
  h.sp--; h.fert[id] = stufeVon(h, id) + 1;
  if (FERTIGKEITEN[id].art === 'aktiv' && h.leiste.indexOf(id) < 0) { const i = h.leiste.indexOf(null); if (i >= 0) h.leiste[i] = id; }
  S.ton('aufwertJa'); return true;
}
export function inLeiste(id, platz) {
  const h = S.held; if (!stufeVon(h, id) || FERTIGKEITEN[id].art !== 'aktiv' || platz < 0 || platz >= LEISTE_PLAETZE) return false;
  const alt = h.leiste.indexOf(id); if (alt >= 0) h.leiste[alt] = h.leiste[platz];
  h.leiste[platz] = id; return true;
}
export const umverteilKosten = (h) => Math.round(UMVERTEILEN_GOLD * h.level * (1 + (h.umverteilt || 0)));
export function umverteilen() {
  const h = S.held, kosten = umverteilKosten(h), baum = KLASSEN_BAUM[h.klasse];
  if (!baum || !baum.start) return false;
  if (h.gold < kosten) return false;
  let punkte = 0; for (const id in h.fert) punkte += h.fert[id];
  h.gold -= kosten; h.umverteilt = (h.umverteilt || 0) + 1;
  h.fert = {}; h.fert[baum.start] = 1; h.sp += punkte - 1; h.leiste = [baum.start, null, null, null]; h.skillCd = {};
  S.ton('gold'); return true;
}
// Punkte, die ein Held mit Klasse haben sollte (für alte Stände): 1 je Level ab Level 3, die Start-Fertigkeit ist gratis
export function punkteSoll(h) { return h.klasse === 'neuling' ? 0 : Math.max(0, h.level - 2); }
export function klasseStart(h) {
  const baum = KLASSEN_BAUM[h.klasse]; h.fert = {}; h.leiste = [null, null, null, null]; h.skillCd = {};
  if (baum && baum.start) { h.fert[baum.start] = 1; h.leiste[0] = baum.start; }
  h.sp = punkteSoll(h);
}

// ---------- Fertigkeiten benutzen ----------
const ev = KOMPASS.ereignis;
export function nutzeFaehigkeit(id) {
  const h = S.held, w = S.werte;
  if (!id) { S.aus('meldung', { text: h.klasse === 'neuling' ? 'Fertigkeiten bekommst du mit deiner Klasse.' : 'Lege eine Fertigkeit in die Leiste (Fertigkeiten).', farbe: '#d9dde6' }); return false; }
  const f = FERTIGKEITEN[id], s = stufeVon(h, id);
  if (!f || f.klasse !== h.klasse || !s) return false;
  if ((h.skillCd[id] || 0) > 0 || h.ausweichT > 0 || h.sprung) return false;
  h.skillCd[id] = f.lade; h.rastet = false;
  const weite = id === 'sprung' ? wert(id, 'weite') : 8, ziel = sucheZiel(weite);
  const a = ziel ? Math.atan2(ziel.y - h.y, ziel.x - h.x) : Math.atan2(h.blickY, h.blickX);
  h.blickX = Math.cos(a); h.blickY = Math.sin(a); h.lunge = 0.18; h.lungeW = a;
  h.anim = { name: f.anim, t: 0, dauer: f.anim === 'halfslash' ? 0.5 : f.anim === 'shoot' ? 0.5 : 0.45, drehen: id === 'wirbel' };
  const mal = (n) => wert(id, n) / 100;
  const tref = (m, faktor, rueck) => { const r = wurf(faktor, m); schadeMonster(m, r.dmg, r.krit, h.x, h.y, rueck || 1, r.verfehlt); };
  const spaeter = (t, fn) => h.ausl.push({ t, fn });
  switch (id) {
    case 'wirbel': {
      const rad = wert(id, 'radius');
      for (let i = 0; i < 4; i++) fx('hieb', h.x + Math.cos(i * Math.PI / 2) * 1.1, h.y + Math.sin(i * Math.PI / 2) * 1.1 - 0.4, { w: i * Math.PI / 2, s: 0.55, dauer: 0.35, ausblenden: true });
      for (let k = 0; k < 4; k++) bogen(h.x, h.y - 0.25, a + k * Math.PI / 2, rad, '#ffe9a0', 2.2, 0.28);
      ring(h.x, h.y, rad + 0.2, '#ffe9a0', 0.35);
      for (const m of gegnerIn(h.x, h.y, rad)) tref(m, mal('schaden'), 1.6);
      ruck(0.15); S.ton('wirbel'); break;
    }
    case 'schildstoss': {
      spaeter(0.12, () => {
        const px = h.x + Math.cos(a) * 1.0, py = h.y + Math.sin(a) * 1.0 - 0.3;
        fx('magie2', px, py, { s: 1.4, dauer: 0.35 }); bogen(h.x, h.y - 0.3, a, 2.0, '#9fd8ff', 1.6, 0.3); ring(px, py + 0.3, 1.2, '#9fd8ff', 0.3);
        for (const m of gegnerIn(h.x, h.y, 2.4)) { if (Math.abs(winkel(Math.atan2(m.y - h.y, m.x - h.x), a)) > 0.75) continue; tref(m, mal('schaden'), 3); if (!m.boss) m.betaeubt = Math.max(m.betaeubt, wert(id, 'betaeubt')); }
        ruck(0.18); S.ton('stampf');
      });
      break;
    }
    case 'schrei': {
      stoss(S.kompass, ev.schrei.e, ev.schrei.s);
      ring(h.x, h.y, 3.5, '#ff9a5a', 0.5, 0.25); ruck(0.2); fx('funken', h.x, h.y - 0.6, { s: 1.4, dauer: 0.5 }); fx('glanz', h.x, h.y - 0.6, { s: 1.2, dauer: 0.5 });
      for (const m of gegnerIn(h.x, h.y, 3.5)) if (!m.boss) { m.betaeubt = wert(id, 'betaeubt'); m.zustand = 'jagd'; }
      h.buffs.schaden = { w: mal('schaden'), t: 5 };
      S.aus('meldung', { text: 'Kampfschrei! +' + wert(id, 'schaden') + ' % Schaden', farbe: '#ff9a5a' }); S.ton('schrei'); break;
    }
    case 'sprung': {
      let zx = h.x + Math.cos(a) * weite * 0.6, zy = h.y + Math.sin(a) * weite * 0.6;
      if (ziel) { zx = ziel.x - Math.cos(a) * 0.7; zy = ziel.y - Math.sin(a) * 0.7; }
      h.sprung = { t: 0, dauer: 0.42, x0: h.x, y0: h.y, x1: zx, y1: zy, mal: mal('schaden') }; h.schutz = 0.5;
      h.anim = { name: 'slash', t: 0, dauer: 0.42 }; S.ton('ausweichen'); break;
    }
    case 'erdspalter': {
      const lang = wert(id, 'laenge'), getroffen = new Set();
      for (let i = 1; i <= Math.round(lang / 0.8); i++) {
        spaeter(0.15 + i * 0.05, () => {
          const d = i * 0.8, x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d;
          if (istFest(S.karte, x, y)) return;
          fx('erdstacheln', x, y - 0.45, { s: 0.85, dauer: 0.55, add: false });
          if (i % 2) explosion(x, y, 6, FN.grau, 2.5, 0.1, 0.5);
          for (const m of gegnerIn(x, y, 0.95)) if (!getroffen.has(m)) { getroffen.add(m); tref(m, mal('schaden'), 1.2); if (!m.boss) m.betaeubt = Math.max(m.betaeubt, 0.6); }
          if (i === 1) { ruck(0.25); S.ton('stampf'); }
        });
      }
      break;
    }
    case 'dreifach': {
      const n = wert(id, 'pfeile');
      spaeter(0.28, () => { for (let i = 0; i < n; i++) schiesseH(a + (i - (n - 1) / 2) * 0.2, 'pfeil', mal('schaden')); S.ton('pfeil'); });
      break;
    }
    case 'zielen': {
      stoss(S.kompass, ev.zielen.e, ev.zielen.s); h.kritLadung = wert(id, 'krits'); fx('glanz', h.x, h.y - 0.6, { s: 1, dauer: 0.6 });
      ring(h.x, h.y, 1.4, '#4fe08a', 0.5); S.aus('meldung', { text: 'Ruhige Hand: ' + h.kritLadung + ' sichere Krits', farbe: '#4fe08a' }); S.ton('ruhe'); break;
    }
    case 'feuerpfeil': {
      const rad = wert(id, 'radius'), m0 = mal('schaden');
      spaeter(0.3, () => { schiesseH(a, 'feuerpfeil', m0, { v: 13, treffer: (m, p) => feuerExplosion(p.x, p.y, rad, m0) }); S.ton('pfeil'); });
      break;
    }
    case 'eispfeil': {
      const m0 = mal('schaden'), frost = wert(id, 'frost');
      spaeter(0.3, () => { schiesseH(a, 'eispfeil', m0, { v: 14, treffer: (m) => { tref(m, m0, 0.6); friere(m, frost); } }); S.ton('pfeil'); });
      break;
    }
    case 'pfeilregen': {
      const rad = wert(id, 'radius'), m0 = mal('schaden');
      const zx = ziel ? ziel.x : h.x + Math.cos(a) * 4.5, zy = ziel ? ziel.y : h.y + Math.sin(a) * 4.5;
      ring(zx, zy, rad, '#bfffcf', 0.6, 0.08); fx('regen', zx, zy - 0.6, { s: rad * 0.95, dauer: 1.7 });
      for (let i = 0; i < 5; i++) spaeter(0.35 + i * 0.3, () => {
        for (let j = 0; j < 6; j++) { const aa = Math.random() * 6.28, rr = Math.random() * rad; funke(zx + Math.cos(aa) * rr, zy + Math.sin(aa) * rr * 0.7, 0, 0, 0.35, 0.09, FN.weiss, 0, 1.6, -9); }
        for (const m of gegnerIn(zx, zy, rad)) tref(m, m0, 0.3);
      });
      S.ton('pfeil'); break;
    }
    case 'feuerball': {
      const rad = wert(id, 'radius'), m0 = mal('schaden');
      spaeter(0.22, () => { schiesseH(a, 'feuerball', m0, { v: 9, r: 0.3, ttl: 7.5 / 9, treffer: (m, p) => feuerExplosion(p.x, p.y, rad, m0) }); S.ton('zauber'); });
      break;
    }
    case 'sammeln': {
      stoss(S.kompass, ev.sammeln.e, ev.sammeln.s);
      const heil = Math.round(w.leben * mal('heil')); h.leben = Math.min(w.leben, h.leben + heil); zahl(h.x, h.y - 1, '+' + heil, '#5ff08a', 1.1);
      h.schild = Math.round(w.leben * mal('schild')); h.schildT = 4;
      fx('heilung', h.x, h.y - 0.7, { s: 1.6, dauer: 0.8 }); fx('glanz', h.x, h.y - 0.4, { s: 1.4, dauer: 0.6 });
      for (let i = 0; i < 22; i++) funke(h.x + (Math.random() - 0.5) * 1.2, h.y + (Math.random() - 0.5) * 0.5, 0, 0, 1 + Math.random() * 0.6, 0.1, i % 2 ? FN.gruen : FN.hellblau, 2, Math.random() * 0.4);
      ring(h.x, h.y, 1.5, '#7fffb0', 0.7); S.aus('meldung', { text: 'Gesammelt: +' + heil + ' Leben und ein Schild', farbe: '#7fd3ff' }); S.ton('ruhe'); break;
    }
    case 'eiszapfen': {
      const n = wert(id, 'zapfen'), m0 = mal('schaden'), frost = wert(id, 'frost');
      spaeter(0.24, () => { for (let i = 0; i < n; i++) schiesseH(a + (i - (n - 1) / 2) * 0.16, 'eiszapfen', m0, { v: 12, treffer: (m) => { tref(m, m0, 0.5); friere(m, frost); } }); S.ton('zauber'); });
      break;
    }
    case 'kettenblitz': {
      const n = wert(id, 'ziele'), m0 = mal('schaden');
      fx('blitzkugel', h.x + Math.cos(a) * 0.5, h.y - 0.6, { s: 0.9, dauer: 0.4 });
      spaeter(0.22, () => {
        let von = { x: h.x + Math.cos(a) * 0.5, y: h.y - 0.5 }, jetzt = ziel; const schon = new Set();
        if (!jetzt) { blitzLinie(von.x, von.y, h.x + Math.cos(a) * 5, h.y + Math.sin(a) * 5 - 0.3); return; }
        for (let i = 0; i < n && jetzt; i++) {
          const z = jetzt; schon.add(z);
          const vx = von.x, vy = von.y;
          spaeter(i * 0.09, () => { if (z.tot) return; blitzLinie(vx, vy, z.x, z.y - 0.4); fx('donnerkugel', (vx + z.x) / 2, (vy + z.y) / 2 - 0.4, { s: 0.6, dauer: 0.25, w: Math.atan2(z.y - vy, z.x - vx) }); fx('blitzkugel', z.x, z.y - 0.5, { s: 0.7, dauer: 0.35 }); tref(z, m0, 0.4); });
          von = { x: z.x, y: z.y - 0.4 }; jetzt = null; let bd = 4.5;
          for (const m of gegnerIn(z.x, z.y, 4.5)) { if (schon.has(m)) continue; const d = Math.hypot(m.x - z.x, m.y - z.y); if (d < bd) { bd = d; jetzt = m; } }
        }
        S.ton('zauber');
      });
      break;
    }
    case 'erdstoss': {
      const zx = ziel ? ziel.x : h.x + Math.cos(a) * 4, zy = ziel ? ziel.y : h.y + Math.sin(a) * 4, m0 = mal('schaden'), bt = wert(id, 'betaeubt');
      for (let i = 0; i < 7; i++) { const aa = i / 6 * 6.283, rr = i ? 1.1 : 0; spaeter(0.25 + i * 0.03, () => fx('erdstacheln', zx + Math.cos(aa) * rr, zy + Math.sin(aa) * rr * 0.7 - 0.45, { s: 0.9, dauer: 0.6, add: false })); }
      spaeter(0.32, () => { ruck(0.25); explosion(zx, zy, 16, FN.grau, 3, 0.12, 0.6); for (const m of gegnerIn(zx, zy, 1.7)) { tref(m, m0, 0.5); if (!m.boss) m.betaeubt = Math.max(m.betaeubt, bt); } S.ton('stampf'); });
      break;
    }
    case 'flammenkreis': {
      const rad = wert(id, 'radius'), m0 = mal('schaden');
      fx('feuerkreis', h.x, h.y - 0.5, { s: rad * 0.75, dauer: 0.7 }); ring(h.x, h.y, rad, '#ff9a40', 0.5, 0.2);
      spaeter(0.15, () => { for (const m of gegnerIn(h.x, h.y, rad)) { tref(m, m0, 4); brenne(m, m0 * 0.15); } explosion(h.x, h.y, 30, FN.orange, 5, 0.12, 0.6); ruck(0.2); S.ton('explosion'); });
      break;
    }
  }
  return true;
}
const winkel = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
// Geschoss des Helden (mit eigenem Treffer-Verhalten)
export function schiesseH(a, bild, mal, o) {
  o = o || {}; const h = S.held, w = S.werte, v = o.v || (bild === 'pfeil' ? 15 : 11.5);
  S.geschosse.push({ von: 'h', x: h.x + Math.cos(a) * 0.4, y: h.y + Math.sin(a) * 0.4 - 0.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: o.r || 0.22, ttl: o.ttl || (w.reichweite + 1.5) / v, bild, mal, explo: 0, t: 0, krit: h.kritLadung > 0, treffer: o.treffer || null });
}
function feuerExplosion(x, y, rad, m0) {
  const h = S.held;
  explosion(x, y, 30, FN.orange, 5, 0.14, 0.6); ring(x, y, rad, '#ffb050', 0.35, 0.25); ruck(0.2); S.ton('explosion'); fx('explosion', x, y - 0.4, { s: 0.6 + rad * 0.25, dauer: 0.55 });
  for (const m of gegnerIn(x, y, rad)) { const r = wurf(m0, m); schadeMonster(m, r.dmg, r.krit, x, y, 1.4, r.verfehlt); brenne(m, m0 * 0.12); }
  void h;
}
export function friere(m, t) { if (m.tot) return; if (m.boss) t *= 0.35; m.eis = Math.max(m.eis || 0, t); m.betaeubt = Math.max(m.betaeubt, t); fx('eisblock', m.x, m.y - 0.45 * m.gr, { s: 0.7 * Math.max(1, m.gr), dauer: Math.min(0.9, t), add: true }); }
export function brenne(m, anteil) { if (m.tot) return; m.brennt = { t: 3, anteil, takt: 0 }; }

// Zeitschritt: Sprung, Stärkungen, Brennen
export function faehigSchritt(dt) {
  const h = S.held;
  for (const n in h.skillCd) if (h.skillCd[n] > 0) h.skillCd[n] = Math.max(0, h.skillCd[n] - dt * S.werte.lade);
  for (const n in h.buffs) { const b = h.buffs[n]; if (b && b.t > 0) { b.t -= dt; if (b.t <= 0) delete h.buffs[n]; } }
  if (h.sprung) {
    const s = h.sprung; s.t += dt; const p = Math.min(1, s.t / s.dauer);
    const zx = s.x0 + (s.x1 - s.x0) * p, zy = s.y0 + (s.y1 - s.y0) * p;
    bewege(S.karte, h, zx - h.x, zy - h.y); h.hoehe = Math.sin(p * Math.PI) * 1.1;
    if (Math.random() < 0.6) funke(h.x, h.y, 0, 0, 0.3, 0.12, FN.weiss, 3, h.hoehe);
    if (p >= 1) {
      h.sprung = null; h.hoehe = 0;
      fx('sprunghieb', h.x + h.blickX * 0.6, h.y - 0.4, { s: 0.7, dauer: 0.3, w: Math.atan2(h.blickY, h.blickX), ausblenden: true });
      ring(h.x, h.y, 2, '#ffe9a0', 0.4, 0.2); explosion(h.x, h.y, 22, FN.grau, 4, 0.12, 0.6); ruck(0.3);
      for (const m of gegnerIn(h.x, h.y, 1.9)) { const r = wurf(s.mal, m); schadeMonster(m, r.dmg, r.krit, h.x, h.y, 2, r.verfehlt); }
      S.ton('stampf');
    }
  }
  for (const m of S.monster) {
    if (m.tot) continue;
    if (m.eis > 0) m.eis -= dt;
    if (m.brennt) {
      const b = m.brennt; b.t -= dt; b.takt -= dt;
      if (b.takt <= 0) { b.takt = 0.5; const dmg = Math.max(1, Math.round((S.werte.min + S.werte.max) / 2 * b.anteil)); schadeMonster(m, dmg, false, m.x, m.y - 0.1, 0, false, true); funke(m.x, m.y - 0.3, 0, 0, 0.6, 0.1, FN.orange, 2, 0.3); }
      if (b.t <= 0) m.brennt = null;
    }
  }
}
