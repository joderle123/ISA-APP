// „Am Herd“: Regeln ohne Grafik. Schneiden (Abstand führen, Messer ziehen), Pfanne (Hitze, wenden), Nudeln und Soße zugleich fertig.
export const RUNDEN = {
  schneiden: { sy: '🔪', titel: 'Gleich dick', text: 'Finger einrollen, Messer ziehen.' },
  pfanne: { sy: '🥞', titel: 'Goldbraun', text: 'Hitze einstellen, im richtigen Moment wenden.' },
  alles: { sy: '🍝', titel: 'Alles zugleich', text: 'Nudeln und Soße: beides heiß auf den Teller.' },
};
const k01 = (x) => Math.max(0, Math.min(1, x));
export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
// ---------- Schneiden. Maße in Millimetern, x = 0 am rechten Ende. hart: so viel Messerweg braucht ein Schnitt
export const GEMUESE = [
  { id: 'zucchini', r: 24, lang: 210, nutz: 112, soll: 12, hart: 105, weich: 0 },
  { id: 'karotte', r: 15, lang: 190, nutz: 76, soll: 8, hart: 170, weich: 0 },
  { id: 'tomate', r: 34, lang: 68, nutz: 50, soll: 9, hart: 130, weich: 1 },
];
export function neuerSchnitt() { return { nr: 0, kralle: false, x: 0, schnitt: 0, tief: 0, ruhe: 0, matsch: 0, flach: 0, schief: 0, scheiben: [[], [], []], fertig: false }; }
export const gemuese = (G) => GEMUESE[G.nr];
export const dicke = (G) => G.x - G.schnitt;
// Hand führt: mm nach links (+). Zurück nur bis zum letzten Schnitt
export function fuehre(G, mm) { const g = gemuese(G), alt = G.x; if (G.tief > 0.06) { G.schief += Math.abs(mm); return G.x; } G.x = Math.max(G.schnitt, Math.min(g.nutz, G.x + mm)); return G.x - alt; }
// Messer zieht: Weg in mm. Gibt 'flach' (Finger liegen noch lang da), 'duenn' (kein Abstand), 'ab' oder null
export function ziehe(G, weg) { const g = gemuese(G); if (!G.kralle) { if (weg > 0) G.flach += weg; return 'flach'; } if (dicke(G) < 2) return 'duenn'; G.ruhe = 0; G.tief += weg / g.hart; if (G.tief < 1) return null; G.scheiben[G.nr].push(Math.round(dicke(G) * 10) / 10); G.schnitt = G.x; G.tief = 0; return 'ab'; }
// Messer liegt auf und bewegt sich nicht: drücken
export function druecke(G, dt) { const g = gemuese(G); if (!G.kralle || dicke(G) < 2) return null; G.ruhe += dt; if (G.ruhe < 0.45) return null; if (g.weich) G.matsch = Math.min(1.6, G.matsch + dt * 0.55); return 'drueckt'; }
export const durch = (G) => gemuese(G).nutz - G.schnitt < 5 || G.scheiben[G.nr].length >= 12;
export function naechstes(G) { if (G.nr >= GEMUESE.length - 1) { G.fertig = true; return false; } G.nr++; G.x = G.schnitt = G.tief = G.ruhe = 0; G.kralle = false; return true; }
// Anteil der Scheiben, die zusammen gar werden: höchstens 30 % neben der Dicke der meisten
export function gleich(l) { if (!l.length) return 0; const s = [...l].sort((a, b) => a - b), m = s[Math.floor(s.length / 2)]; return l.filter((d) => Math.abs(d - m) <= m * 0.3).length / l.length; }
export const bratfarbe = (d, soll) => soll / Math.max(1, d);   // 1 = goldbraun, darüber dunkel, darunter noch roh
export function punkteSchnitt(G) { const g = G.scheiben.map(gleich); return [g.reduce((a, b) => a + b, 0) / 3 >= 0.8, G.matsch < 0.5, G.scheiben.every((l, i) => { const s = [...l].sort((a, b) => a - b), m = s[Math.floor(s.length / 2)] || 0; return Math.abs(m - GEMUESE[i].soll) <= GEMUESE[i].soll * 0.35; })]; }
// ---------- Pfanne. Stufe 0…9, Temperatur in °C; die Pfanne braucht Zeit zum Heizen und hält die Hitze
export const zielT = (stufe) => 20 + stufe * 28;
export function neuePfanne() { return { stufe: 0, T: 20, butter: 0, braun: 0, rauch: 0, nr: 0, teig: null, teller: [], probe: 0, gerissen: 0, geklebt: 0, t: 0 }; }
export const heize = (p, dt) => { const z = zielT(p.stufe); p.T += (z - p.T) * dt / (z > p.T ? 7 : 11); };
// Was ein Wassertropfen macht
export const tropfen = (T) => (T < 95 ? 'liegt' : T < 150 ? 'blubbert' : T < 212 ? 'tanzt' : 'verpufft');
export function butterRein(p) { p.butter = 1; p.braun = 0; p.schmilzt = 0; }
export function giesse(p, dt) { if (!p.teig) { p.teig = { r: 0.02, unten: 0, oben: 0, fest: 0, seite: 0, klebt: p.butter < 0.3 || p.T < 110 }; p.T -= 16; } p.teig.r = Math.min(0.128, p.teig.r + dt * 0.052 * (0.03 / Math.max(0.03, p.teig.r)) ** 0.35); }
export function pfanneWeiter(p, dt) { const aus = []; p.t += dt; heize(p, dt); if (p.butter > 0) { p.schmilzt = k01((p.schmilzt || 0) + dt * Math.max(0, p.T - 32) / 260); const v = p.braun; if (!p.teig) p.braun += dt * Math.max(0, p.T - 172) / 420; if (v < 0.55 && p.braun >= 0.55) aus.push('braun'); if (v < 1 && p.braun >= 1) { p.rauch++; aus.push('rauch'); } }
  const t = p.teig; if (t && !t.giesst) { const v = Math.exp((p.T - 178) / 26) / 6.6 * (p.T < 90 ? 0.2 : 1); if (t.seite === 0) t.unten += v * dt; else t.oben += v * dt * 1.35; const f0 = t.fest; t.fest = Math.min(1.4, t.fest + dt * Math.max(0, p.T - 95) / 83 / 7); if (f0 < 0.3 && t.fest >= 0.3) aus.push('blasen'); if (f0 < 0.8 && t.fest >= 0.8) aus.push('matt'); const d = t.seite === 0 ? t.unten : t.oben; if (d >= 1.75 && !t.schwarz) { t.schwarz = true; aus.push('brennt'); } } return aus; }
// Schwung 0…: aus dem Handgelenk. Gibt 'nichts', 'riss', 'schwappt', 'daneben', 'gewendet'
export function wende(p, schwung) { const t = p.teig; if (!t || schwung < 0.35) return 'nichts'; if (t.fest < 0.62) { if (!t.riss) { t.riss = true; p.gerissen++; } return 'riss'; } if (schwung > 2.6) { t.falte = true; } t.seite = 1 - t.seite; if (t.seite === 1) t.gewendet = true; return schwung > 2.6 ? 'gefaltet' : 'gewendet'; }
export const farbe = (d) => (d < 0.55 ? 'blass' : d <= 1.4 ? 'gold' : d < 1.75 ? 'dunkel' : 'schwarz');
export function aufTeller(p) { const t = p.teig; if (!t || !t.gewendet || t.oben < 0.15) return null; const gut = farbe(t.unten) === 'gold' && t.oben >= 0.32 && t.oben <= 1.4; const k = { unten: t.unten, oben: t.oben, gut, riss: !!t.riss, falte: !!t.falte, r: t.r }; p.teller.push(k); p.teig = null; p.butter = Math.max(0, p.butter - 0.75); p.braun = 0; return k; }
export const punktePfanne = (p) => [p.teller.filter((k) => k.gut).length >= 2, p.gerissen === 0 && p.teller.every((k) => !k.falte), p.rauch === 0 && p.teller.every((k) => farbe(k.unten) !== 'schwarz')];
// ---------- Alles zugleich. Zeit in Minuten (1 Minute = MIN Sekunden)
export const MIN = 3.6, NUDEL = 9;
export function neuesEssen() { return { t: 0, a: 0, b: 0, W: 18, deckel: false, salz: false, nudel: null, schaum: 0, ueber: 0, ab: null, S: 18, dick: 0, boden: 0, angebrannt: 0, spritzt: 0, ruehr: 0, stielInnen: false, gestossen: false, fertig: false }; }
export function essenWeiter(E, dt) { const aus = [], m = dt / MIN; E.t += m;
  // Wasser: mit Deckel geht weniger Hitze verloren
  if (E.ab === null) { const kalt = E.W < 99.5, heiz = E.a * (E.deckel ? 1.75 : 1.25), verlust = (E.W - 18) * (E.deckel ? 0.012 : 0.032); E.W = Math.min(100, E.W + (heiz - verlust) * m); if (kalt && E.W >= 99.5) aus.push('kocht'); E.sprudelt = E.W >= 98 ? k01((heiz - verlust) / 9) : 0;
    if (E.nudel !== null) { const v = E.nudel; E.nudel += m * (E.W > 96 ? 1 : E.W > 80 ? 0.55 : 0.1); if (v < NUDEL - 1.5 && E.nudel >= NUDEL - 1.5) aus.push('probe'); if (v < NUDEL + 2.5 && E.nudel >= NUDEL + 2.5) aus.push('weich'); E.schaum = k01(E.schaum + (E.sprudelt > (E.deckel ? 0.2 : 0.72) ? (E.deckel ? 1.1 : 0.5) : -0.9) * m); if (E.schaum >= 1) { E.schaum = 0.55; E.ueber++; aus.push('ueber'); } } }
  // Soße: wird dick, setzt unten an, wenn niemand rührt
  const z = 18 + E.b * 22; E.S += (z - E.S) * m / (z > E.S ? 1.5 : 4); E.S = Math.min(E.S, 106); const koch = k01((E.S - 78) / 20), d0 = E.dick; E.dick += m * koch * (0.088 + 0.01 * E.b); E.boden = Math.max(0, E.boden + m * koch * (0.02 + 0.045 * Math.max(0, E.b - 2)) * (E.dick > 1.15 ? 1.8 : 1) - E.ruehr * dt * 0.8); E.ruehr = 0; if (E.boden >= 1) { E.boden = 0.35; E.angebrannt++; aus.push('angebrannt'); } E.spritzt = k01((E.b - 5) / 3) * koch; if (d0 < 1 && E.dick >= 1) { E.sosseT = E.t; aus.push('sosse'); }
  if (!E.stielInnen && !E.gestossen && E.t > 7.5) { E.gestossen = true; aus.push('stiel'); }
  if (E.ab !== null && E.warte === undefined && E.dick >= 1) { E.warte = Math.max(0, E.t - E.ab); E.bereit = E.t; aus.push('beides'); }
  return aus; }
export const nudelRein = (E) => { if (E.nudel === null && E.ab === null) { E.nudel = 0; E.W -= 7; E.kaltRein = E.W < 85; return true; } return false; };
export const giessAb = (E) => { if (E.nudel === null || E.ab !== null) return false; E.ab = E.t; return true; };
export const biss = (E) => (E.nudel === null ? null : E.nudel < NUDEL - 1.6 ? 'hart' : E.nudel <= NUDEL + 1.8 ? 'al dente' : 'matschig');
export function rest(E) { E.aus = E.a === 0 && E.b === 0; E.fertig = true; }
export const punkteEssen = (E) => [biss(E) === 'al dente' && E.ueber === 0, (E.warte === undefined ? 9 : E.warte) <= 2 && E.angebrannt === 0, !!E.aus && E.stielInnen && !E.gestossen];
// Nudeln warten und die Soße ist schon lange fertig: wie lange das Erste auf das Zweite wartet
