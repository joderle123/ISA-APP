// „Ruhige Hand“: Regeln ohne Grafik. Der Puls macht die Hand zittrig; lang ausatmen und Muskeln loslassen senken ihn.
export const RUNDEN = {
  luft: { sy: '🔑', titel: 'Der Schlüssel', text: 'Dein Herz rast, die Hand zittert. Erst lang ausatmen, dann zielen.' },
  los: { sy: '✍️', titel: 'Die Unterschrift', text: 'Dein Körper hält irgendwo fest. Finde die Stellen. Anspannen, loslassen.' },
  eile: { sy: '🚌', titel: 'Der Bus wartet nicht', text: 'Drei Handgriffe, zwei Minuten. Wann lohnt sich eine Pause?' },
};
export const START = { luft: 128, los: 124, eile: 116 }, RUHE = 74, ZEIT = 120;
// Ausschlag der Hand in Metern (auf die Nahansicht bezogen)
export const zittern = (puls) => Math.max(0.0004, Math.pow(Math.max(0, puls - RUHE) / 50, 1.35) * 0.0105);
export const wackel = (t, puls) => { const a = zittern(puls); return [a * (Math.sin(t * 31) * 0.5 + Math.sin(t * 47 + 1) * 0.35 + Math.sin(t * 5.3) * 0.45), a * (Math.sin(t * 37 + 2) * 0.5 + Math.sin(t * 53) * 0.35 + Math.sin(t * 4.1 + 1) * 0.45)]; };
// Atem: halten = ein, loslassen = aus. L = { voll 0…1, aus: Sekunden am Stück ausgeatmet, oben: Sekunden mit voller Lunge }
export const EIN = 3.4, AUS = 5.4;
export const neueLunge = () => ({ voll: 0.25, aus: 9, oben: 0, ein: false, zuege: 0, tief: 0.25 });
export function atemSchritt(L, halten, puls, dt) {
  let was = null; if (halten) { if (!L.ein) { if (L.voll > 0.35 && L.aus > 0.2 && L.aus < 8) was = 'kurz'; L.ein = true; L.aus = 0; L.oben = 0; } L.voll = Math.min(1, L.voll + dt / EIN); L.tief = L.voll; if (L.voll >= 1) { L.oben += dt; if (L.oben > 2.5) puls += dt * 3; } else puls += dt * 0.9; }
  else { if (L.ein) { L.ein = false; L.aus = 0; L.von = L.tief; } if (L.voll > 0.02) { L.aus += dt; L.voll = Math.max(0, L.voll - dt / AUS); if (L.von > 0.5) puls -= dt * 3.1 * Math.min(1, (puls - RUHE) / 14); if (L.voll <= 0.02) { if (L.von > 0.5) { L.zuege++; was = 'zug'; } L.aus = 9; } } }
  if (was === 'kurz') puls += 3; return [Math.max(RUHE, Math.min(140, puls)), was];
}
// Körperstellen: im Bild sichtbar angespannt (fest) oder locker
export const STELLEN = { kiefer: 'Kiefer', schultern: 'Schultern, Nacken', haende: 'Hände', beine: 'Beine' };
export const FEST = [['schultern', 'haende', 'beine'], ['kiefer', 'schultern', 'haende'], ['kiefer', 'schultern', 'beine'], ['kiefer', 'haende', 'beine']];
export const HALTE = 2.6, LOSZEIT = 2.2;
export const TREFFER = 0.0046;      // Schlüsselloch: so genau muss die Spitze beim Loslassen sein
// Unterschrift: Mittellinie, Breite der Spur in Metern
export const SPUR = 0.0078, LINIE = Array.from({ length: 61 }, (_, i) => { const t = i / 60; return [-0.105 + 0.21 * t, 0.026 * Math.sin(t * 9.4) * (1 - t * 0.55) + 0.008 * Math.sin(t * 22)]; });
export function naheLinie(x, y, ab, weit = 6) { let b = [ab, 9]; for (let i = Math.max(0, ab - 2); i <= Math.min(60, ab + weit); i++) { const d = Math.hypot(LINIE[i][0] - x, LINIE[i][1] - y); if (d < b[1]) b = [i, d]; } return b; }
// Volles Glas: verschüttet wird durch Zittern und durch Hast (Geschwindigkeit in m/s)
export const schwapp = (puls, v, dt) => Math.max(0, zittern(puls) * 260 - 0.55 + Math.max(0, v - 0.3) * 4) * dt * 0.09;
export const STOERUNG = [[16, 'tuer', 17], [44, 'handy', 13], [72, 'ruf', 14]];
export const sterneRuhe = (fehler) => (fehler <= 1 ? 3 : fehler <= 4 ? 2 : 1);
