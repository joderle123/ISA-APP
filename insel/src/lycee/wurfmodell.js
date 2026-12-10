// Gemeinsames Wurfmodell für alle Basketball-Spiele (Auftrag 10.12.2026: „aus der Ecke einen Dreier schmeißen –
// viel zu einfach“). Vorbild sind aktuelle Basketballspiele: Ein Wurf hängt ab von
//   Abstand · Deckung (wie nah, steht der Verteidiger zwischen dir und dem Korb, springt er mit) ·
//   Wurf aus der Bewegung · Ausdauer · Können der Figur · und dem Timing beim Loslassen.
// Die grüne Zone auf der Anzeige ist so breit wie das Fenster, das du wirklich hast – sie wird sichtbar kleiner,
// wenn du bedrängt, müde oder in Bewegung wirfst. Auch „Perfekt“ ist kein sicherer Korb: Ein offener Dreier
// mit perfektem Timing fällt in etwa drei von vier Fällen, ein bedrängter deutlich seltener.

export const WURF_ZEIT = 1.0;      // so lange braucht der Balken von 0 bis 1 (Sekunden)
export const WURF_MITTE = 0.84;    // hier ist der höchste Punkt des Sprungs – der beste Moment zum Loslassen

// Grundwerte je Wurfart: halbe Fensterbreite (Anteil des Balkens) und Trefferquote bei perfektem, offenem Wurf
export function wurfArt(d, dreier) {
  if (d < 2.3) return { art: 'nah', fenster: 0.1, quote: 0.9, name: 'Nahwurf' };
  if (d < 4.6) return { art: 'mittel', fenster: 0.08, quote: 0.86, name: 'Mitteldistanz' };
  if (!dreier) return { art: 'lang', fenster: 0.062, quote: 0.78, name: 'langer Zweier' };
  if (d < 7.6) return { art: 'dreier', fenster: 0.052, quote: 0.72, name: 'Dreier' };
  return { art: 'weit', fenster: Math.max(0.024, 0.052 - (d - 7.6) * 0.014), quote: Math.max(0.2, 0.62 - (d - 7.6) * 0.16), name: 'weiter Dreier' };
}

// Deckung 0 (frei) … 1 (voll bedrängt). schuetze/verteidiger: { p: {x,z}, y?, haende? }, korb: {x,z}
export function deckung(schuetze, verteidiger, korb) {
  let c = 0;
  const kx = korb.x - schuetze.p.x, kz = korb.z - schuetze.p.z, kl = Math.hypot(kx, kz) || 1;
  for (const v of verteidiger) {
    const dx = v.p.x - schuetze.p.x, dz = v.p.z - schuetze.p.z, d = Math.hypot(dx, dz);
    if (d > 3.2) continue;
    // steht er zwischen mir und dem Korb (vorne) oder hinter mir?
    const vorn = (dx * kx + dz * kz) / (kl * (d || 1));          // -1 hinten … 1 genau vorne
    let k = d < 0.7 ? 1 : d < 1.2 ? 0.85 : d < 1.8 ? 0.5 : d < 2.5 ? 0.22 : 0.08;
    k *= vorn > 0.3 ? 1 : vorn > -0.2 ? 0.7 : 0.35;
    if (((v.y || 0) > 0.15 || v.haende) && d < 2.2) k = Math.min(1, k * 1.25 + 0.08);   // Hände oben / springt mit
    c = Math.max(c, k);
  }
  return Math.min(1, c);
}
export const deckungName = (c) => (c < 0.15 ? 'Offen' : c < 0.45 ? 'Leicht bedrängt' : c < 0.75 ? 'Bedrängt' : 'Stark bedrängt');

// Fenster (halbe Breite) für diesen Wurf
export function wurfFenster({ d, dreier, deck = 0, tempo = 0, ausdauer = 1, koennen = 1, leicht = false }) {
  const a = wurfArt(d, dreier);
  let w = a.fenster * koennen;
  w *= 1 - 0.55 * deck;                                   // bedrängt: deutlich kleiner
  w *= 0.62 + 0.38 * Math.max(0, Math.min(1, ausdauer));  // müde: kleiner
  if (tempo > 1.4) w *= tempo > 3.5 ? 0.62 : 0.78;        // aus der Bewegung
  if (leicht) w *= 1.6;
  return { w: Math.max(0.012, w), art: a };
}

// Bewertung des Loslassens: m = Balkenstand beim Loslassen
export function timing(m, w) {
  const e = m - WURF_MITTE, a = Math.abs(e);
  const note = a <= w * 0.4 ? 'perfekt' : a <= w ? 'gut' : a <= w * 2.2 ? 'knapp' : 'daneben';
  return { note, frueh: e < 0, e };
}
export const timingName = (t) => (t.note === 'perfekt' ? 'Perfekt' : t.note === 'gut' ? (t.frueh ? 'Etwas früh' : 'Etwas spät') : t.frueh ? (t.note === 'knapp' ? 'Zu früh' : 'Viel zu früh') : (t.note === 'knapp' ? 'Zu spät' : 'Viel zu spät'));

// Trefferwahrscheinlichkeit
export function trefferChance({ d, dreier, deck = 0, note = 'gut', ausdauer = 1, koennen = 1, tempo = 0 }) {
  const a = wurfArt(d, dreier);
  let c = a.quote * (note === 'perfekt' ? 1 : note === 'gut' ? 0.72 : note === 'knapp' ? 0.36 : 0.06);
  c *= 1 - (note === 'perfekt' ? 0.55 : 0.7) * deck;      // auch perfekt getimt: Deckung zählt
  c *= 0.8 + 0.2 * Math.max(0, Math.min(1, ausdauer));
  c *= 0.85 + 0.15 * Math.min(1.2, koennen);
  if (tempo > 3.5 && d > 2.3) c *= 0.85;
  return Math.max(0.01, Math.min(0.96, c));
}

// Für die KI: wie viel ist dieser Wurf wert (erwartete Punkte), wenn sie normal gut trifft
export function wurfWert({ d, dreier, deck = 0, ausdauer = 1, koennen = 1 }) {
  const c = trefferChance({ d, dreier, deck, note: 'gut', ausdauer, koennen }) * 1.12;
  return c * (dreier ? 3 : 2);
}

// KI-Timing: gute Schützinnen und Schützen treffen das Fenster öfter
export function kiNote(koennen = 1, deck = 0) {
  const r = Math.random(), p = 0.28 * koennen * (1 - deck * 0.4), g = p + 0.45;
  return r < p ? 'perfekt' : r < g ? 'gut' : r < g + 0.25 ? 'knapp' : 'daneben';
}
