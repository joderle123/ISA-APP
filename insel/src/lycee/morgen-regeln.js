// „Bus um 7:32“: der Morgen als Ablauf ohne Grafik. Zeiten in Minuten seit 0:00. Maße in Metern, Wohnung x −2,5…2,5, z −2,3…2,3.
export const BUS = 7 * 60 + 32, WEG = 6, LOS = BUS - WEG, TEMPO = 2.6, uhr = (m) => Math.floor(m / 60) + ':' + String(Math.floor(m) % 60).padStart(2, '0');
export const RUNDEN = { normal: { sy: '🌅', titel: 'Normaler Morgen', text: 'Alles schaffen, ohne zu rennen.', start: 405 }, besetzt: { sy: '🚪', titel: 'Bad besetzt', text: 'Bis 6:58 ist das Bad zu.', start: 405, frei: 418 }, verschlafen: { sy: '😱', titel: 'Verschlafen', text: 'Alles geht nicht. Was muss sein?', start: 421 } };
// raum: bad – zimmer – flur – kueche liegen in einer Kette, dazwischen je eine Tür
export const RAEUME = ['bad', 'zimmer', 'flur', 'kueche'], TUEREN = [[-0.9, 0], [0.3, 0.8], [1.5, 0]];
export const TUN = {
  dusche: { sy: '🚿', name: 'Duschen', raum: 'bad', ort: [-2.0, -1.5, 0], min: 0.5, neben: 3, dann: 5 }, zaehne: { sy: '🪥', name: 'Zähne putzen', raum: 'bad', ort: [-0.55, -1.55, Math.PI], min: 3 },
  anziehen: { sy: '👕', name: 'Anziehen', raum: 'zimmer', ort: [-1.85, 0.95, Math.PI], min: 4 }, tasche: { sy: '🎒', name: 'Tasche packen', raum: 'zimmer', ort: [-1.6, 1.75, -Math.PI / 2], min: 4 }, handy: { sy: '📱', name: 'Kurz aufs Handy', raum: 'zimmer', ort: [-0.45, 1.2, 0], min: 7, extra: true },
  toast: { sy: '🍞', name: 'Frühstücken', raum: 'kueche', ort: [0.55, -1.5, Math.PI], ort2: [1.95, -0.62, Math.PI], min: 1, neben: 4, dann: 5 }, brot: { sy: '🥪', name: 'Pausenbrot machen', raum: 'kueche', ort: [1.3, -1.5, Math.PI], min: 3 },
  sport: { sy: '👟', name: 'Sportbeutel holen', raum: 'flur', ort: [0.8, 0.75, Math.PI], min: 1 }, jacke: { sy: '🧥', name: 'Jacke und Schuhe', raum: 'flur', ort: [2.1, 0.75, Math.PI], min: 2 }, tuer: { sy: '🚌', name: 'Los zum Bus', raum: 'flur', ort: [2.2, 1.65, Math.PI / 2], min: 0 },
};
export const PFLICHT = ['dusche', 'zaehne', 'anziehen', 'toast', 'brot', 'tasche', 'sport', 'jacke'];
export function weg(ab, raum, ziel) { const a = RAEUME.indexOf(ab.raum), b = RAEUME.indexOf(raum), l = []; if (a < b) for (let i = a; i < b; i++) l.push(TUEREN[i]); else for (let i = a - 1; i >= b; i--) l.push(TUEREN[i]); l.push([ziel[0], ziel[1]]); return l; }
export const laenge = (p, l) => l.reduce((s, q, i) => s + Math.hypot(q[0] - (i ? l[i - 1][0] : p[0]), q[1] - (i ? l[i - 1][1] : p[1])), 0);
export function neuerMorgen(id) { return { id, t: RUNDEN[id].start, p: [-0.75, 1.2], yaw: 0, raum: 'zimmer', reihe: [], weg: null, tut: null, fertig: {}, stufe: {}, neben: {}, log: [], laeuft: false, aus: null }; }
export const besetzt = (M) => M.t < (RUNDEN[M.id].frei || 0);
export const ortVon = (M, id) => id === 'toast' && M.stufe.toast ? TUN.toast.ort2 : TUN[id].ort;
// Warum etwas gerade nicht geht (oder null). Was schon in der Reihe steht, zählt als erledigt.
export function sperre(M, id) { const d = (x) => M.fertig[x] || M.reihe.includes(x) || (M.tut && M.tut.id === x); if (M.fertig[id]) return 'schon'; if (M.neben[id]) return 'warten'; if (TUN[id].raum === 'bad' && besetzt(M)) return 'besetzt'; if (id === 'dusche' && d('anziehen')) return 'angezogen'; if (id === 'jacke' && !d('anziehen')) return 'pyjama'; if (id === 'tuer' && !d('jacke')) return 'schuhe'; return null; }
export function tippe(M, id) { const s = sperre(M, id); if (s) return s; M.laeuft = true; const i = M.reihe.indexOf(id); if (i >= 0) { M.reihe.splice(i, 1); return 'raus'; } if (M.tut && M.tut.id === id) return 'laeuft'; if (M.reihe.length >= 3) return 'voll'; M.reihe.push(id); return 'ok'; }
// dt in Minuten. Meldet Ereignisse als Liste [art, id].
export function weiter(M, dt) { const ev = []; if (!M.laeuft || M.aus) return ev; const vorher = besetzt(M); M.t += dt; if (vorher && !besetzt(M)) ev.push(['frei']); if (M.tut) M.tut.beginn ??= M.t;
  for (const id in M.neben) { M.neben[id] -= dt; if (M.neben[id] <= 0) { delete M.neben[id]; M.stufe[id] = 1; M.log.push({ id, neben: true, von: M.t - TUN[id].neben, bis: M.t }); ev.push(['bereit', id]); } }
  if (!M.tut && M.reihe.length) { const id = M.reihe.shift(); if (sperre(M, id)) ev.push(['gehtnicht', id]); else { const o = ortVon(M, id); M.tut = { id, weg: weg(M, TUN[id].raum, o), rest: M.stufe[id] ? TUN[id].dann : TUN[id].min, da: false, beginn: M.t }; M.tut.ganz = M.tut.rest; } }
  const T = M.tut; if (T && !T.da) { let s = TEMPO * dt; while (s > 0 && T.weg.length) { const q = T.weg[0], dx = q[0] - M.p[0], dz = q[1] - M.p[1], l = Math.hypot(dx, dz); if (l > 0.01) M.yaw = Math.atan2(dx, dz); if (l <= s) { M.p = [q[0], q[1]]; s -= l; T.weg.shift(); } else { M.p[0] += dx / l * s; M.p[1] += dz / l * s; s = 0; } } if (!T.weg.length) { T.da = true; T.an = M.t; M.raum = TUN[T.id].raum; M.yaw = ortVon(M, T.id)[2]; ev.push(['da', T.id]); } }
  else if (T) { T.rest -= dt; if (T.rest <= 0) { M.tut = null; M.log.push({ id: T.id, von: T.an, bis: M.t }); if (T.id === 'tuer') { M.aus = M.t <= LOS + 0.5 ? 'bus' : 'weg'; ev.push(['los']); } else if (TUN[T.id].neben && !M.stufe[T.id]) { M.neben[T.id] = TUN[T.id].neben; ev.push(['laeuft', T.id]); } else { M.fertig[T.id] = M.t; ev.push(['fertig', T.id]); } } }
  if (!M.aus && M.t >= BUS) { M.aus = 'weg'; ev.push(['los']); } return ev; }
export const fehlt = (M) => PFLICHT.filter((id) => !M.fertig[id]);
// Minuten, in denen etwas nebenbei lief und man selbst etwas getan hat
export const gespart = (M) => { let s = 0; for (const n of M.log.filter((l) => l.neben)) for (const a of M.log.filter((l) => !l.neben)) s += Math.max(0, Math.min(n.bis, a.bis) - Math.max(n.von, a.von)); return Math.round(s); };
export function sterneMorgen(M) { if (M.aus !== 'bus') return 1; const f = fehlt(M); if (M.id === 'verschlafen') return f.every((x) => ['dusche', 'toast', 'brot'].includes(x)) && f.filter((x) => x === 'toast' || x === 'brot').length < 2 ? 3 : 2; return f.length ? 2 : 3; }
