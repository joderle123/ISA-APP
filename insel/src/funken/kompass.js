// Funkenreich: der innere Kompass. Zwei Werte −1 … +1: e = Energie (ruhig ↔ aufgeladen), s = Stimmung (schlecht ↔ gut).
// Vier Zustände (Wut, Schwung, Fokus, Tief) mit Nutzen und Preis, Stärke wächst weich mit dem Abstand von der Mitte.
// Reine Logik ohne Zeichnen, damit sie auch in Node prüfbar ist.
import { KOMPASS } from './daten.js';

export const ZUSTAENDE = {
  wut: { name: 'Wut', farbe: '#ff5a4a' },
  schwung: { name: 'Schwung', farbe: '#ffd23f' },
  fokus: { name: 'Fokus', farbe: '#4fe08a' },
  tief: { name: 'Tief', farbe: '#5aa0ff' },
  mitte: { name: 'Ausgeglichen', farbe: '#e8e8f0' },
  ausraster: { name: 'Ausraster', farbe: '#ff2a2a' },
};

export function neuerKompass() { return { e: 0, s: 0, anschlag: 0, ausraster: 0, muede: 0, rastet: false }; }

const klemm = (v) => (v < -1 ? -1 : v > 1 ? 1 : v);
const weich = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function zustand(k) {
  if (k.ausraster > 0) return 'ausraster';
  if (staerke(k) < 0.06) return 'mitte';
  if (k.e >= 0) return k.s < 0 ? 'wut' : 'schwung';
  return k.s >= 0 ? 'fokus' : 'tief';
}
export function staerke(k) { return weich(0.12, 0.85, Math.min(1, Math.hypot(k.e, k.s))); }

// Stoß durch ein Ereignis. Wesenszüge (zuege = Set) verändern die Wirkung.
export function stoss(k, de, ds, zuege, art) {
  if (zuege) {
    if (art === 'treffer') { if (zuege.has('heisssporn')) de *= 1.5; if (zuege.has('dickesFell')) ds *= 0.5; }
    if (art === 'sieg' && zuege.has('frohnatur')) ds *= 1.7;
  }
  k.e = klemm(k.e + de); k.s = klemm(k.s + ds);
}
export function setze(k, e, s) { k.e = klemm(e); k.s = klemm(s); }

// Zeitschritt. lage: { kampf (nicht in der Akademie), lebenAnteil, nahGegner, rastet, zuege, tiefRast }
export function kompassSchritt(k, dt, lage) {
  const z = lage.zuege;
  if (k.ausraster > 0) {
    k.ausraster -= dt;
    if (k.ausraster <= 0) { k.ausraster = 0; k.e = -0.5; k.s = -0.5; k.anschlag = 0; return 'ausrasterEnde'; }
    return null;
  }
  if (lage.rastet) {
    const tempo = (zustand(k) === 'tief' ? 2 : 1) * 0.9 * dt;
    const ziel = KOMPASS.ereignis.rast;
    k.e += (ziel.e - k.e) * Math.min(1, tempo); k.s += (ziel.s - k.s) * Math.min(1, tempo);
    k.muede = 0;
    return null;
  }
  // zurück zur Mitte
  const de = dt / KOMPASS.drift * (z && z.has('ruhepol') ? 2 : 1), ds = dt / KOMPASS.drift;
  k.e -= k.e * Math.min(1, de); k.s -= k.s * Math.min(1, ds);
  const ev = KOMPASS.ereignis;
  if (lage.kampf) {
    if (lage.lebenAnteil < 0.3) k.e = klemm(k.e + ev.wenigLeben.e * dt * (z && z.has('heisssporn') ? 1.5 : 1));
    if (lage.nahGegner >= 4) k.e = klemm(k.e + ev.bedraengt.e * dt);
    k.muede += dt * (z && z.has('ausdauer') ? 0.5 : 1);
    if (k.muede > KOMPASS.muedeAb) { k.e = klemm(k.e - 0.012 * dt); k.s = klemm(k.s - 0.009 * dt); }
  }
  // Ausraster: Wut am Anschlag
  if (k.e > 0 && k.s < 0 && Math.hypot(k.e, k.s) > 0.9) {
    k.anschlag += dt;
    if (k.anschlag >= KOMPASS.ausraster.anschlag) { k.ausraster = KOMPASS.ausraster.dauer; k.anschlag = 0; return 'ausraster'; }
  } else k.anschlag = Math.max(0, k.anschlag - dt * 2);
  return null;
}

// Wirkung auf die Werte. Schreibt in w (wiederverwendet). klasse: 'krieger' | … | 'neuling'
export function wirkung(k, klasse, zuege, w) {
  w = w || {};
  w.schaden = 0; w.takt = 0; w.abwehr = 0; w.krit = 0; w.kritSchaden = 0; w.lade = 0; w.tempo = 0; w.ep = 0; w.heil = 0; w.rast = 1; w.konz = 0;
  const z = zustand(k); w.zustand = z;
  if (z === 'mitte') { w.st = 0; return w; }
  if (z === 'ausraster') {
    w.st = 1; w.schaden = KOMPASS.ausraster.schaden; w.abwehr = KOMPASS.ausraster.abwehr * (zuege && zuege.has('eisern') ? 0.5 : 1); w.takt = 0.1;
    return w;
  }
  const st = staerke(k); w.st = st;
  const basis = KOMPASS.wirkung[z], anders = (KOMPASS.klasse[klasse] && KOMPASS.klasse[klasse][z]) || {};
  const v = (n) => ((anders[n] != null ? anders[n] : basis[n]) || 0) * st;
  if (z === 'wut') {
    w.schaden = v('schaden') + (zuege && zuege.has('heisssporn') ? 0.1 * st : 0); w.takt = v('takt');
    w.abwehr = v('abwehr') * (zuege && zuege.has('eisern') ? 0.5 : 1); w.konz = v('konz');
  } else if (z === 'schwung') {
    w.tempo = v('tempo'); w.takt = v('takt'); w.krit = v('krit'); w.ep = v('ep');
    const d = Math.hypot(k.e, k.s);
    if (d > 0.85) w.abwehr = basis.uebermut * Math.min(1, (d - 0.85) / 0.25) * (zuege && zuege.has('eisern') ? 0.5 : 1);
  } else if (z === 'fokus') {
    w.kritSchaden = v('kritSchaden'); w.lade = v('lade'); w.krit = v('krit'); w.heil = v('heil'); w.schaden = v('schaden');
  } else if (z === 'tief') {
    w.abwehr = v('abwehr'); w.tempo = v('tempo'); w.schaden = v('schaden'); w.rast = 1 + (basis.rast - 1) * st;
  }
  return w;
}

const pz = (x) => (x > 0 ? '+' : '−') + Math.round(Math.abs(x) * 100) + ' %';
// kurzer Text der Wirkung: „Schaden +22 % · Abwehr −18 %“ (höchstens drei Angaben)
export function wirkungText(w) {
  const t = [];
  if (w.zustand === 'mitte') return 'keine Wirkung';
  if (Math.abs(w.schaden) >= 0.01) t.push('Schaden ' + pz(w.schaden));
  if (Math.abs(w.tempo) >= 0.01) t.push('Tempo ' + pz(w.tempo));
  if (Math.abs(w.takt) >= 0.01 && t.length < 2) t.push('Angriff ' + pz(w.takt));
  if (Math.abs(w.kritSchaden) >= 0.01) t.push('Krit-Schaden ' + pz(w.kritSchaden));
  if (Math.abs(w.lade) >= 0.01) t.push('Laden ' + pz(w.lade));
  if (Math.abs(w.krit) >= 0.005 && t.length < 3) t.push('Krit ' + (w.krit > 0 ? '+' : '−') + Math.round(Math.abs(w.krit) * 100));
  if (Math.abs(w.abwehr) >= 0.01) t.push('Abwehr ' + pz(w.abwehr));
  if (Math.abs(w.konz) >= 0.01 && t.length < 3) t.push('Konzentration ' + pz(w.konz));
  return t.slice(0, 3).join(' · ');
}
