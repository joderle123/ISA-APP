// „Vor der Klasse“: Regeln ohne Grafik. Jede Person im Saal hat eine Aufmerksamkeit a (0…1), die nur an der Haltung zu sehen ist.
export const RUNDEN = {
  blick: { sy: '👀', titel: 'Alle mitnehmen', text: 'Du redest. Dein Blick wandert. Wer nie angeschaut wird, ist weg.' },
  stimme: { sy: '🗣️', titel: 'Tempo und Pausen', text: 'Laut, leise, schnell, langsam. Und nach jedem Satz: Luft.' },
  unruhe: { sy: '🔔', titel: 'Es wird unruhig', text: 'Tuscheln, Klingeln, Tür. Du hast nur deinen Blick und die Stille.' },
};
// Plätze: vorne vier, hinten vier; hinten rechts bleibt frei für die Person, die zu spät kommt
export const PLAETZE = [[-2.4, -0.9], [-0.8, -0.9], [0.8, -0.9], [2.4, -0.9], [-3.2, -2.9], [-1.6, -2.9], [0, -2.9], [1.6, -2.9]], FREI = [3.2, -2.9], ICH = [0, 1.62, 3.1];
// weg: wie schnell jemand abschaltet; scheu: ab wann langes Anschauen unangenehm wird (Sekunden)
export const ART = [[1, 2.6], [0.8, 3], [1.1, 2.4], [1.35, 2.6], [1.25, 2.4], [0.9, 1.7], [1.1, 2.8], [1.3, 2.2]];
export const neueKlasse = (a = 0.72) => ART.map(([weg, scheu], i) => ({ i, a: a - (i % 3) * 0.06, weg, scheu, an: 0, hin: 0, starr: false, raus: false }));
const NACHBAR = PLAETZE.map(([x, z]) => PLAETZE.map(([u, v], j) => [j, Math.hypot(u - x, v - z)]).filter(([, d]) => d > 0.1 && d < 2.2).map(([j]) => j));
// ziel: Nummer der angeschauten Person, -1 = ins Leere, 'karte' = auf die Notizen. mehr: Faktor auf das Abschalten (Stocken, Unruhe)
export function klasseSchritt(K, ziel, dt, mehr = 1) {
  const aus = []; for (const p of K) { const hin = ziel === p.i; if (hin) { p.an += dt; p.hin += dt; } else if (p.an) { p.an = Math.max(0, p.an - dt * 2); }
    const starr = hin && p.an > p.scheu; if (starr && !p.starr) aus.push(['starr', p.i]); p.starr = starr || (p.starr && p.an > 0.3);
    if (hin && !starr) p.a += dt * 0.6; else if (starr) p.a -= dt * 0.22; else p.a += dt * (-0.047 * p.weg * mehr * (ziel === 'karte' ? 1.5 : 1) + (ziel >= 0 && NACHBAR[ziel].includes(p.i) ? 0.06 : 0));
    p.a = Math.max(0, Math.min(1, p.a)); if (!p.raus && p.a < 0.22) { p.raus = true; aus.push(['weg', p.i]); } else if (p.raus && p.a > 0.5) { p.raus = false; aus.push(['da', p.i]); } }
  return aus;
}
export const zustand3 = (p) => (p.raus || p.a < 0.28 ? 2 : p.a < 0.5 ? 1 : 0);   // 0 dabei, 1 wird unruhig, 2 weg
export const sterneBlick = (rot) => (rot <= 0 ? 3 : rot <= 2 ? 2 : 1);
// ---------- Stimme: Regler 0…1 für Tempo und Lautstärke; Aufregung macht schneller, eine Pause beruhigt
export const TEMPO = [0.2, 0.66], LAUT = [0.38, 0.82], LUFT = 0.45, GNADE = 0.4;
export const wortTempo = (t) => 1.5 + t * 3.4;
export const wirkTempo = (t, nerv) => Math.max(0, Math.min(1, t * 0.75 + nerv * 0.55));
export const nervSchritt = (n, redet, dt) => Math.max(0, Math.min(1, n + (redet ? 0.075 : -0.6) * dt));
// Satz bewerten: Mittelwerte und Pause danach → [] oder Liste von 'schnell' | 'lahm' | 'leise' | 'laut' | 'atemlos'
export function satzUrteil(s) { const o = [], t = s.t / (s.n || 1), l = s.l / (s.n || 1); if (t > TEMPO[1]) o.push('schnell'); else if (t < TEMPO[0]) o.push('lahm'); if (l < LAUT[0]) o.push('leise'); else if (l > LAUT[1]) o.push('laut'); if (s.pause !== null && s.pause < LUFT) o.push('atemlos'); return o; }
export const sterneStimme = (fehler) => (fehler <= 1 ? 3 : fehler <= 3 ? 2 : 1);
// ---------- Unruhe: wer, was; schritt → null | 'gut' | Grund (Fehler)
export const EREIGNISSE = [['tuscheln', 5, 4], ['klingeln', 2], ['spaet', 8], ['hand', 7], ['lachen', 0, 1], ['tuscheln', 3, 7]];
export const neuesEreignis = (e) => ({ art: e[0], wer: e[1], mit: e[2] ?? -1, t: 0, blick: 0, still: 0, redet: 0, lang: 0 });
export function ereignisSchritt(E, ziel, still, dt) {
  const hin = ziel === E.wer || (E.mit >= 0 && ziel === E.mit); E.t += dt; if (hin) { E.blick += dt; E.lang += dt; } else E.lang = 0; if (still) E.still += dt; else E.redet += dt; if (hin && still) E.beides = (E.beides || 0) + dt;
  if (E.art === 'tuscheln') return (E.beides || 0) > 0.9 || E.blick > 3.2 ? 'gut' : E.t > 9 ? 'weiter' : null;
  if (E.art === 'klingeln') return E.lang > 1.7 ? 'rot' : E.redet > 2.4 && E.t < 4.6 ? 'unter' : E.t > 4.6 ? 'gut' : null;
  if (E.art === 'spaet') return E.lang > 2 ? 'rot' : E.still > 2.6 ? 'halt' : E.t > 6 ? 'gut' : null;
  if (E.art === 'hand') return (E.beides || 0) > 0.7 ? 'gut' : E.t > 9 ? 'uebersehen' : null;
  return E.lang > 1.9 || (E.beides || 0) > 1.2 ? 'gross' : E.t > 5 ? 'gut' : null;
}
