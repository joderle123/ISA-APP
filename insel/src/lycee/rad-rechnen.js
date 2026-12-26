// Radwerkstatt: Fahrphysik (Trittfrequenz, Gänge, Steigung), Strecke und Fehler am Rad
export const GANG = [2.2, 2.8, 3.5, 4.3, 5.2, 6.2, 7.3];   // Meter pro Kurbelumdrehung
export const TMAX = 60, MASSE = 85;
export const STRECKE = [[50, 0], [65, 8], [30, 0], [90, -5], [30, 0], [50, 11], [22, 0], [83, -5]];   // [Länge m, Steigung %]
export const LAENGE = STRECKE.reduce((a, s) => a + s[0], 0);
// Höhenprofil an den Ecken leicht gerundet
export const steigung = (x) => { let s = 0; for (const d of [-8, -4, 0, 4, 8]) { let r = Math.max(0, Math.min(LAENGE - 0.01, x + d)), st = 0; for (const [l, p] of STRECKE) { if (r < l) { st = p; break; } r -= l; } s += st; } return s / 5; };
const HOEHE = (() => { const h = [0]; for (let i = 1; i <= LAENGE + 200; i++) h.push(h[i - 1] + (i <= LAENGE ? steigung(i - 0.5) / 100 : 0)); return h; })();
export const hoehe = (x) => { if (x <= 0) return 0; const i = Math.min(HOEHE.length - 2, Math.floor(x)); return HOEHE[i] + (HOEHE[i + 1] - HOEHE[i]) * Math.min(1, x - i); };
export const trittfrequenz = (v, g) => v / GANG[g] * 60;
// Ein Zeitschritt: z = { x, v, kraft }
export function schritt(z, g, dt) { const cad = trittfrequenz(z.v, g), T = Math.max(0, TMAX * (z.kraft > 0 ? 1 : 0.55) * (1 - cad / 150)), an = T * 2 * Math.PI / GANG[g], q = steigung(z.x) / 100, F = an - MASSE * 9.81 * (q + 0.007) - 0.32 * z.v * z.v; z.v = Math.max(z.v < 0.4 && F < 0 ? 0.35 : 0, Math.min(14, z.v + F / MASSE * dt)); z.x += z.v * dt; const l = T / TMAX; z.kraft = Math.max(0, Math.min(100, z.kraft + (1.1 - 6.5 * l * l) * dt)); z.cad = cad; z.T = T; return z; }
// Wer immer bei 60 bis 95 Umdrehungen schaltet, fährt etwa diese Zeit
export function vorbild() { const z = { x: 0, v: 1.5, kraft: 100 }; let g = 1, t = 0, w = 0; while (z.x < LAENGE && t < 400) { w -= 0.05; const c = trittfrequenz(z.v, g); if (w <= 0) { if (c > 92 && g < 6) { g++; w = 0.6; } else if (c < 66 && g > 0) { g--; w = 0.6; } } schritt(z, g, 0.05); t += 0.05; } return t; }
export const FEHLER = {
  licht: ['Vorderlicht', 'Das Licht vorne ist kaputt. Im Dunkeln sieht dich so niemand rechtzeitig.'], rueck: ['Rücklicht', 'Das Rücklicht fehlt. Autos hinter dir brauchen es, um dich zu sehen.'], klingel: ['Klingel', 'Von der Klingel ist nur noch die Halterung da.'], bremse: ['Vorderbremse', 'Der Bremszug hängt lose. Vor dem Fahren immer beide Bremsen ziehen.'],
  kette: ['Kette', 'Die Kette ist abgesprungen. So drehst du die Pedale ins Leere.'], reifen: ['Hinterrad', 'Der Reifen ist platt. Drück ihn vor jeder Fahrt kurz mit dem Daumen.'], sattel: ['Sattel', 'Der Sattel ist gekippt. Schraube festziehen, dann rutschst du nicht.'], pedal: ['Pedal', 'Ein Pedal fehlt. Ohne Pedal rutscht der Fuß ab.'],
};
export const GUT = { vorn: 'Vorderrad', rahmen: 'Rahmen', lenker: 'Lenker' };
