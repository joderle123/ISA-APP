// „Abend bis Morgen“: Regeln ohne Grafik. Ein Feld = eine halbe Stunde, Feld 0 = 15 Uhr, Feld 18 = 24 Uhr. Alle Werte sind Spielwerte.
export const AB = 15, FELDER = 18;
export const BLOCK = {
  haus: { sy: '📚', name: 'Hausaufgaben', f: 2, pflicht: true }, essen: { sy: '🍝', name: 'Abendessen', f: 1, pflicht: true }, cola: { sy: '🥤', name: 'Cola', f: 1, koff: 1, pflicht: true }, handy: { sy: '📱', name: 'Handy', f: 2, hell: 1 }, serie: { sy: '📺', name: 'Serie', f: 3, hell: 1 }, lesen: { sy: '📖', name: 'Lesen', f: 1, ruhig: 1 }, dusche: { sy: '🚿', name: 'Dusche', f: 1, ruhig: 1, pflicht: true },
  sport: { sy: '🏀', name: 'Training', f: 3, wach: 1, fest: true }, film: { sy: '🎬', name: 'Kinofilm', f: 4, hell: 1, fest: true }, bett: { sy: '🛏️', name: 'Ins Bett', f: 1, pflicht: true },
};
export const ABENDE = {
  mitte: { sy: '🌙', titel: 'Ein normaler Mittwoch', text: 'Schule morgen, aufstehen um 6:30.', auf: 6.5, da: ['haus', 'essen', 'cola', 'handy', 'serie', 'lesen'], fest: {} },
  sport: { sy: '🏀', titel: 'Training am Abend', text: 'Bis 20:30 in der Halle, aufstehen um 6:30.', auf: 6.5, da: ['haus', 'essen', 'cola', 'handy', 'dusche'], fest: { sport: 8 } },
  film: { sy: '🎬', titel: 'Kino am Freitag', text: 'Film bis 22:30, am Samstag um 8:00 raus zum Spiel.', auf: 8, da: ['haus', 'essen', 'cola', 'handy', 'lesen'], fest: { film: 11 } },
};
export const uhr = (h) => { h = ((h % 24) + 24) % 24; let m = Math.round(h * 60); m %= 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
export const zeit = (feld) => AB + feld / 2;
// Passt der Block dort hin? plan = { id: Feld }
export function frei(plan, id, feld) { const f = BLOCK[id].f; if (feld < 0 || feld + f > FELDER) return false; if (id === 'bett') { if (feld < 10) return false; return Object.entries(plan).every(([n, p]) => n === 'bett' || p + BLOCK[n].f <= feld); } if (plan.bett !== undefined && feld + f > plan.bett) return false; return Object.entries(plan).every(([n, p]) => n === id || n === 'bett' || p + BLOCK[n].f <= feld || p >= feld + f); }
export const bereit = (plan, A) => A.da.concat('bett').every((id) => !BLOCK[id].pflicht || plan[id] !== undefined);
export function nacht(plan, A) {
  const bett = zeit(plan.bett), g = []; let koff = 0, hell = 0, wach = 0, ruhig = 0;
  for (const [id, p] of Object.entries(plan)) { const b = BLOCK[id]; if (id === 'bett') continue; const von = zeit(p), bis = von + b.f / 2, spaet = Math.max(0, Math.min(bis, bett) - Math.max(von, bett - 1)); if (b.koff) koff += Math.pow(0.5, (bett - bis) / 5); if (b.hell) hell += spaet; if (b.wach) wach += spaet; if (b.ruhig && spaet > 0) ruhig += 1; }
  const frueh = Math.max(0, 21 - bett); let ein = 10 + koff * 60 + hell * 30 + wach * 30 + frueh * 30 - ruhig * 5; ein = Math.round(Math.max(6, ein)); const schlaf = 24 - bett + A.auf - ein / 60;
  if (koff > 0.5) g.push('koff'); if (hell >= 0.5) g.push('hell'); if (wach >= 0.5) g.push('wach'); if (frueh > 0.4) g.push('frueh'); if (bett >= 23 && schlaf < 8) g.push('spaet'); if (ruhig && !hell) g.push('ruhig');
  return { bett, ein, koff, schlaf, gruende: g, wachheit: Math.max(0, Math.min(1, (schlaf - 4.5) / 3.7)) };
}
export const sterneSchlaf = (plan, A) => { const s = nacht(plan, A).schlaf, kuer = A.da.filter((id) => !BLOCK[id].pflicht), da = kuer.filter((id) => plan[id] !== undefined).length; return s >= 8 ? (da === kuer.length && nacht(plan, A).ein <= 35 ? 3 : 2) : s >= 7 && da === kuer.length ? 2 : 1; };
export const mitte = (l) => { const s = [...l].sort((a, b) => a - b); return Math.round(s[Math.floor(s.length / 2)] || 0); };
