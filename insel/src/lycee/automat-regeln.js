// 🏧 „Am Geldautomaten“: Regeln ohne Grafik. Was die Person dahinter sehen kann, wird ausgerechnet: Sichtlinie vom Auge zur Taste, unterbrochen von der eigenen Hand oder dem eigenen Körper.
export const RUNDEN = {
  ruhig: { sy: '🏧', titel: 'Jemand steht dicht hinter dir', text: '50 € abheben, ohne dass jemand die PIN sieht.' },
  ablenk: { sy: '🧤', titel: 'Jemand spricht dich an', text: 'Genau in dem Moment, in dem die Karte herauskommt.' },
  pruef: { sy: '🔍', titel: 'Ist hier alles in Ordnung?', text: 'Erst den Automaten prüfen, dann die Karte.' },
};
// Maße in Metern. Tastenfeld liegt fast waagrecht vor der Person; Blick nach −z
export const FELD = { x: 0, y: 1.0, z: -0.3, b: 0.052, t: 0.044 }, SCHLITZ = { x: 0.27, y: 1.3, z: -0.44 }, GELD = { x: 0, y: 1.1, z: -0.42 }, SUMMEN = [20, 50, 100];
export const TASTEN = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
export const taste = (i) => ({ x: FELD.x + (i % 3 - 1) * FELD.b, y: FELD.y + (1.5 - Math.floor(i / 3)) * 0.008, z: FELD.z + (Math.floor(i / 3) - 1.5) * FELD.t });
export const HAND = { b: 0.1, h: 0.035, t: 0.2 };   // Hand als Dach über den Tasten
const kasten = (a, b, m, g) => { let t0 = 0, t1 = 1; for (const k of ['x', 'y', 'z']) { const d = b[k] - a[k], l = m[k] - g[k], r = m[k] + g[k]; if (Math.abs(d) < 1e-9) { if (a[k] < l || a[k] > r) return false; continue; } let p = (l - a[k]) / d, q = (r - a[k]) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return false; } return true; };
// Sieht das Auge die Taste? hand = Mitte der Hand oder null, ich = { x, z } Standplatz
export function sieht(auge, i, hand, ich) { const k = taste(i), d = Math.hypot(auge.x - k.x, auge.z - k.z); if (d > 2.0) return false; if (hand && kasten(auge, k, hand, { x: HAND.b / 2 + 0.006, y: HAND.h / 2 + 0.01, z: HAND.t / 2 })) return false; const dx = k.x - auge.x, dz = k.z - auge.z, L = dx * dx + dz * dz, t = ((ich.x - auge.x) * dx + (ich.z - auge.z) * dz) / L; if (t > 0 && t < 1 && Math.hypot(auge.x + dx * t - ich.x, auge.z + dz * t - ich.z) < 0.2) return false; return true; }
export function neuerAutomat(runde, z = Math.random) {
  const pin = []; while (pin.length < 4) { const n = String(Math.floor(z() * 10)); if (pin[pin.length - 1] !== n) pin.push(n); }
  return { runde, pin: pin.join(''), phase: 'karte', ein: '', t: 0, tp: 0, falsch: 0, gesehen: [], summe: 0, karte: 0, geld: 0, wegT: 0, fertig: null, trick: runde === 'pruef' ? ['schlitz', 'klappe', 'nichts'][Math.floor(z() * 3)] : 'nichts', geprueft: {}, gesagt: 0, blickT: 0, abstand: 0, stur: z() < 0.5 };
}
const ende = (A, wie, sterne) => { A.fertig = { wie, sterne }; A.phase = 'ende'; };
export function karteRein(A) { if (A.phase !== 'karte') return ''; if (A.trick === 'schlitz') { ende(A, 'kopiert', 0); return 'kopiert'; } A.phase = 'pin'; A.tp = 0; return 'pin'; }
// auge = null, wenn niemand hinschaut. Rückgabe: 'tipp' | 'falsch' | 'einzug' | 'ok'
export function tippe(A, i, auge, hand, ich) { if (A.phase !== 'pin') return ''; const T = TASTEN[i]; if (T === 'C') { A.ein = ''; A.gesehen = []; return 'tipp'; } if (T === 'OK') { if (A.ein.length < 4) return 'kurz'; if (A.ein === A.pin) { A.phase = 'betrag'; return 'ok'; } A.falsch++; A.ein = ''; A.gesehen = []; if (A.falsch >= 3) { ende(A, 'einzug', 0); return 'einzug'; } return 'falsch'; } if (A.ein.length >= 4) return ''; A.ein += T; A.gesehen.push(!!auge && sieht(auge, i, hand, ich)); return 'tipp'; }
export function waehle(A, e) { if (A.phase !== 'betrag') return false; A.summe = e; A.phase = 'raus'; A.tp = 0; A.wegT = 0; return true; }
export function nimmKarte(A) { if (A.phase !== 'raus') return false; A.karte = 1; A.phase = 'geld'; A.tp = 0; return true; }
export function nimmGeld(A) { if (A.phase !== 'geld' || A.trick === 'klappe') return false; A.geld = 1; A.phase = 'fertig'; A.tp = 0; return true; }
// Zeit läuft: weg = Person ist vom Automaten weggedreht
export function automatSchritt(A, weg, dt) { const aus = []; if (A.fertig) return aus; A.t += dt; A.tp += dt; if (A.phase === 'raus' || (A.phase === 'geld' && A.trick !== 'klappe')) { if (weg) { A.wegT += dt; if (A.wegT > 1.5) { ende(A, A.phase === 'raus' ? 'karteWeg' : 'geldWeg', 0); aus.push('weg'); } } if (!A.fertig && A.tp > 32) { ende(A, 'zurueck', 1); aus.push('zurueck'); } } return aus; }
export const gesehen = (A) => A.gesehen.filter(Boolean).length;
export function schluss(A) { const n = gesehen(A); ende(A, n >= 3 ? 'pin' : 'gut', n >= 3 ? 1 : n || A.falsch ? 2 : A.runde === 'pruef' && !A.geprueft.schlitz ? 2 : 3); }
// Weggehen ist immer erlaubt. Bei einem manipulierten Automaten ist es genau richtig
export function abbruch(A) { if (A.phase === 'geld' && A.trick === 'klappe') ende(A, 'klappeWeg', 1); else if (A.trick !== 'nichts') ende(A, 'erkannt', A.phase === 'karte' ? 3 : 2); else if (A.phase === 'karte') ende(A, A.runde === 'pruef' ? 'vorsichtig' : 'gegangen', 2); else ende(A, 'gegangen', 2); }
export function melden(A) { ende(A, 'gemeldet', A.phase === 'geld' ? (gesehen(A) >= 3 ? 2 : 3) : 3); }
