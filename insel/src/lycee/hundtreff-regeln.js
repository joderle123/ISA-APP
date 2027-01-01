// „Fremder Hund“: Regeln ohne Grafik. Der Hund reagiert auf Abstand, Tempo und Richtung des Körpers. Gezeigt wird das nur an seiner Körpersprache.
export const RUNDEN = {
  nah: { sy: '🐕', titel: 'Kennenlernen', text: 'Seitlich, langsam, abwarten. Der Hund entscheidet, ob er kommt.' },
  hand: { sy: '✋', titel: 'Streicheln', text: 'Beim kleinsten Zeichen: Hand weg.' },
  los: { sy: '🌳', titel: 'Ganz still stehen', text: 'Ein Hund ohne Leine läuft auf dich zu. Beweg dich nicht.' },
};
// raum = ab diesem Abstand spürt er dich, scheu = wie schnell er sich anspannt; ja = darf man hin?
export const HUNDE = [{ raum: 2.1, scheu: 0.8, ja: true }, { raum: 2.7, scheu: 1.35, ja: true }, { raum: 2.5, scheu: 1.5, ja: false }];
export const START = [0.2, 3.3], FELD = { x: 2.3, v: 3.7, h: -2.6 }, ZIEL = [1.9, -2.2];
// M = { x, z, r (Blickrichtung, 0 = +z), v }, H = { x, z }; frontal: 1 = genau auf den Hund zu, 0 = seitlich
export const frontal = (M, H) => { const dx = H.x - M.x, dz = H.z - M.z, d = Math.hypot(dx, dz) || 1; return Math.max(0, (Math.sin(M.r) * dx + Math.cos(M.r) * dz) / d); };
export function spannung(st, M, H, h, dt) {
  const d = Math.hypot(H.x - M.x, H.z - M.z), c = Math.max(0, 1 - d / h.raum), f = frontal(M, H); let a = 0;
  if (c > 0) a += h.scheu * (M.v > 0.05 ? M.v * (0.25 + f) * (0.5 + c) : Math.max(0, f - 0.7) * 1.1);
  if (d < 0.75 && M.v > 0.05) a += 1.2;
  if (M.v <= 0.05 && f <= 0.75) a -= 0.3; else if (!c) a -= 0.2;
  return Math.max(0, Math.min(1.05, st + a * dt));
}
// Vertrauen wächst nur, wenn man in seiner Nähe ruhig und nicht frontal steht
export const vertraut = (vt, st, M, H, h, dt) => { const d = Math.hypot(H.x - M.x, H.z - M.z); return M.v <= 0.05 && frontal(M, H) <= 0.75 && st < 0.45 && d < h.raum + 0.25 ? vt + dt / 3.2 : vt; };
// ---------- Streicheln
export const GUT = ['schulter', 'brust', 'ruecken'], ZEICHEN = ['kopf', 'ohren', 'starr', 'gaehnen', 'lecken'], FRIST = 1.35, PAUSE = 2.1;
export const folge = (z = Math.random) => { const l = [...ZEICHEN]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return [...l, l[0]]; };
export const STREICHELN = 15;   // Sekunden Streicheln, bis die Runde geschafft ist
// Punkt auf dem Hund (Hund schaut nach +z, Schulterhöhe etwa 0,55)
export function stelle(x, y, z, amKopf) { if (amKopf) return 'kopf'; if (z < -0.38) return 'rute'; if (y < 0.3) return 'pfote'; if (z > 0.2) return y < 0.5 ? 'brust' : 'schulter'; return z > 0.02 ? 'schulter' : 'ruecken'; }
// ---------- Stehen bleiben: wie lange er schnuppert, wie viel Unruhe er verträgt (Pixel Fingerweg)
export const WELLEN = [{ zeit: 6, bellt: 0 }, { zeit: 9, bellt: 2 }, { zeit: 12, bellt: 3, ball: true }], RUHE = 70;
export const sterne = (rot) => (rot <= 0 ? 3 : rot <= 2 ? 2 : 1);
