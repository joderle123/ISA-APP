// Rechnen für „Herzdruck“ (herz.js): Druck bewerten, Runde auswerten. Richtwerte: ERC-Leitlinien 2025, Basismaßnahmen Erwachsene:
// 100–120 Mal pro Minute, mindestens 5 und höchstens 6 cm tief, danach ganz entlasten, 30 Mal drücken : 2 Mal beatmen.
export const TEMPO = [100, 120], TIEFE = [5, 6], TAKT = 60 / 110;
// d = { tiefe (cm, größte), rest (cm beim Start), abstand (s seit dem letzten Start, null = erster) }
export function druckUrteil(d) {
  if (d.rest > 0.9) return 'los';
  if (d.tiefe < TIEFE[0] - 0.2) return 'flach';
  if (d.tiefe > TIEFE[1] + 0.3) return 'tief';
  if (d.abstand !== null && d.abstand < 60 / (TEMPO[1] + 6)) return 'schnell';
  if (d.abstand !== null && d.abstand > 60 / (TEMPO[0] - 6)) return 'langsam';
  return 'gut';
}
export function auswerten(l) {
  const n = l.length; if (!n) return { n: 0, gut: 0, tempo: 0, tiefe: 0, los: 0, sterne: 0, tipp: 'flach' };
  const ab = l.map((d) => d.abstand).filter((x) => x !== null && x < 1.6).sort((a, b) => a - b), p = (f) => Math.round(l.filter(f).length / n * 100);
  const tempo = ab.length ? Math.round(60 / ab[Math.floor(ab.length / 2)]) : 0, gut = p((d) => d.urteil === 'gut'), arten = {};
  for (const d of l) if (d.urteil !== 'gut') arten[d.urteil] = (arten[d.urteil] || 0) + 1;
  return { n, gut, tempo, tiefe: p((d) => d.tiefe >= TIEFE[0] - 0.2 && d.tiefe <= TIEFE[1] + 0.3), los: p((d) => d.rest <= 0.9), sterne: gut >= 75 ? 3 : gut >= 50 ? 2 : gut >= 25 ? 1 : 0, tipp: (Object.entries(arten).sort((a, b) => b[1] - a[1])[0] || ['gut'])[0] };
}
