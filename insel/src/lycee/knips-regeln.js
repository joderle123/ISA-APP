// „Gutes Bild“: Regeln ohne Grafik. Ein Foto ist eine Reihe von Messwerten; daraus folgt, was gelungen ist.
export const RUNDEN = {
  bewerbung: { sy: '🪟', titel: 'Bewerbungsfoto', text: 'Licht, Abstand, Hintergrund, richtiger Moment.' },
  sprung: { sy: '🤸', titel: 'Im Sprung', text: 'Den höchsten Punkt erwischen. Von wo sieht es hoch aus?' },
  online: { sy: '🙋', titel: 'Darf das online?', text: 'Foto machen, Person fragen, Verräterisches verdecken.' },
};
export const sterne = (p) => Math.max(1, p.filter(Boolean).length), MAX = 6;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));
// Brennweite: 1× ist das normale Weitwinkel eines Handys (Hochformat 3:4)
export const bildwinkel = (zoom) => 2 * Math.atan(Math.tan(31 * Math.PI / 180) / zoom) * 180 / Math.PI;
// Stimmung der Person, Takt 5,4 s: schaut weg → schaut her → lächelt → Augen zu
export function laune(t) { const p = t % 5.4; return p < 1.3 ? 'weg' : p < 2.3 ? 'her' : p < 4.6 ? 'froh' : 'zu'; }
// Sprung: Höhe der Füße über dem Tuch. Takt 1,7 s, davon 0,35 s im Tuch
export const TAKT = 1.7, HOCH = 0.95;
export function sprung(t) { const p = (t % TAKT) / TAKT; if (p < 0.2) return -0.16 * Math.sin(p / 0.2 * Math.PI); const q = (p - 0.2) / 0.8; return HOCH * 4 * q * (1 - q); }
// m: { licht −1…1 (1 = Licht von vorn), kopf (Anteil der Bildhöhe), ku, kv (Kopfmitte im Bild, −1…1), fu (Füße im Bild, v), abstand, hoehe (Kamera minus Augen), laune, sprung, stoer: [Namen], mast }
export function maengel(id, m) { const l = [];
  if (id === 'sprung') { if (m.sprung < HOCH * 0.82) l.push('tief'); if (m.fu < -0.98 || m.kv > 0.94 || Math.abs(m.ku) > 0.8) l.push('ab'); if (m.kopf < 0.04) l.push('klein'); if (m.hoehe > -0.75) l.push('oben'); if (m.mast) l.push('mast'); return l; }
  if (m.licht < -0.15) l.push('gegen'); else if (m.licht < 0.3) l.push('halb'); if (m.laune === 'zu') l.push('zu'); else if (m.laune === 'weg') l.push('weg'); else if (m.laune === 'her') l.push('ernst'); if (m.abstand < 0.95) l.push('nase'); if (m.kopf < 0.2) l.push('klein'); if (m.kopf > 0.56 || Math.abs(m.ku) > 0.5 || m.kv > 0.95) l.push('ab'); if (Math.abs(m.hoehe) > 0.22 * Math.max(1, m.abstand * 0.8)) l.push(m.hoehe > 0 ? 'oben' : 'unten'); if (m.stoer.length) l.push('stoer'); return l; }
export function punkte(id, m, a = {}) { const l = maengel(id, m), ohne = (...k) => !k.some((x) => l.includes(x));
  if (id === 'bewerbung') return [ohne('gegen', 'halb', 'stoer'), ohne('nase', 'klein', 'ab', 'oben', 'unten'), ohne('zu', 'weg', 'ernst')];
  if (id === 'sprung') return [ohne('tief'), ohne('ab', 'klein'), ohne('oben', 'mast')];
  return [a.gefragt === 'ja', m.stoer.every((s) => (a.verdeckt || []).includes(s)), ohne('gegen', 'zu', 'weg', 'klein') && !a.gesichtZu]; }
// Wie jemand auf ein Bild von sich reagiert: nicken, zögern oder Kopfschütteln. Zögern ist kein Ja.
export function reaktion(m) { const l = maengel('online', m).filter((x) => x !== 'stoer' && x !== 'ernst'); const s = l.filter((x) => ['zu', 'nase', 'unten', 'gegen', 'weg'].includes(x)).length; return s >= 2 || l.includes('zu') ? 'nein' : l.length ? 'zoegert' : 'ja'; }
// Grenzen der Kamera je Runde: [dmin, dmax, hmin, hmax]
export const GRENZE = { bewerbung: [0.5, 2.3, 0.5, 2.1], sprung: [1.9, 5, 0.18, 2.4], online: [0.5, 3.6, 0.5, 2.1] };
export const START = { bewerbung: { phi: 2.55, d: 0.75, h: 1.25, zoom: 1 }, sprung: { phi: 0.2, d: 3.2, h: 1.75, zoom: 1 }, online: { phi: 0.15, d: 1.9, h: 1.5, zoom: 1 } };
export const klemme = (id, c) => { const g = GRENZE[id]; c.d = kl(c.d, g[0], g[1]); c.h = kl(c.h, g[2], g[3]); c.zoom = kl(c.zoom, 1, 3); return c; };
