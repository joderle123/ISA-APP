// „Wasser!“: Rohrbruch, verstopfter Abfluss, Siphon – als Rechnung, ohne Grafik. Drehen im Uhrzeigersinn (Winkel > 0) schließt und zieht fest.
export const RUNDEN = { bruch: { sy: '💦', titel: 'Es spritzt', text: 'Das richtige Ventil finden und zudrehen.' }, pumpen: { sy: '🪠', titel: 'Nichts fließt ab', text: 'Überlauf dicht, dann pumpen.' }, siphon: { sy: '🔧', titel: 'Siphon ausbauen', text: 'Aufschrauben, putzen, dicht zusammenbauen.' } };
const PI2 = Math.PI * 2, kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// ===== Rohrbruch: drei Lecks. quer = Schläuche kreuzen sich, fest = Ventil sitzt fest (dann hilft nur der Haupthahn), strom = Steckdosenleiste am Boden
export function neuerBruch(z = Math.random) { const a = z() < 0.5 ? 'l' : 'r', b = z() < 0.5 ? 'l' : 'r'; return { lecks: [{ seite: a }, { seite: b, quer: true, strom: true }, { seite: b === 'l' ? 'r' : 'l', fest: true, strom: true }], i: 0, v: { l: 1, r: 1, h: 1 }, strom: true, liter: 0, gesamt: 0, t: 0, zu: false, nassStrom: false, falsch: 0, rest: 0, aus: false }; }
export const leck = (G) => G.lecks[G.i], ventilZu = (L) => (L.quer ? (L.seite === 'l' ? 'r' : 'l') : L.seite);
export const fluss = (G) => 0.42 * Math.min(G.v[ventilZu(leck(G))], G.v.h);
export const UMDREHUNG = { l: 1.8, r: 1.8, h: 2.2 }, LEISTE = 9.5;
export function dreheVentil(G, k, w) { const L = leck(G); if (L.fest && k === ventilZu(L)) { G.klemmt = (G.klemmt || 0) + Math.abs(w); return 'klemmt'; } const alt = G.v[k]; G.v[k] = kl(alt - w / PI2 / UMDREHUNG[k]); if (w < 0 && alt < 1) G.falsch += -w; return G.v[k] === alt ? 'ende' : 'dreht'; }
export function bruchWeiter(G, dt) { if (G.aus || G.zu) return []; const ev = [], f = fluss(G), L = leck(G); G.t += dt; G.liter += f * dt; G.gesamt += f * dt; if (L.strom && G.strom && !G.nassStrom && G.liter > LEISTE) { G.nassStrom = true; ev.push('strom'); } if (f < 0.006) { G.zu = true; ev.push('zu'); } return ev; }
export function naechstesLeck(G) { G.i++; G.v = { l: 1, r: 1, h: 1 }; G.liter = 0; G.zu = false; G.klemmt = 0; G.strom = true; }
export const punkteBruch = (G) => [G.gesamt <= 13, !G.nassStrom, !G.wischStrom];
// ===== Saugglocke: d = Druck 0 (oben, sitzt auf) … 1 (ganz gedrückt), unter −0.18 hebt sie ab
export const neuePumpe = () => ({ pfropf: 1, tuch: 0, halt: false, d: 0, hoch: 0, tief: 0, rauf: true, t: 0, letzt: -9, n: 0, dicht: 0, spritz: 0, sitzt: true, aus: false });
export function druecke(G, d) { const ev = []; d = kl(d, -0.5, 1); if (G.aus) return ev; if (d < -0.18 && G.sitzt) { G.sitzt = false; if (G.tief > 0.35) { G.spritz++; ev.push('spritz'); } } if (d >= 0 && !G.sitzt) { G.sitzt = true; G.hoch = d; G.tief = d; ev.push('auf'); } if (d > G.d) { if (G.rauf) { G.hoch = G.d; G.rauf = false; } G.tief = d; } else if (d < G.d && !G.rauf) { G.rauf = true; const weg = G.tief - G.hoch; if (weg > 0.45 && G.sitzt) { const schnell = G.t - G.letzt < 0.2; G.letzt = G.t; G.n++; if (schnell) { G.spritz++; ev.push('spritz'); } const di = G.tuch > 0.25 || G.halt; if (di) G.dicht++; else ev.push('ueber'); G.pfropf = Math.max(0, G.pfropf - (di ? 0.1 : 0.012) * Math.min(1, weg * 1.1)); if (!G.halt) G.tuch = Math.max(0, G.tuch - 0.13); ev.push('stoss'); if (G.pfropf <= 0) { G.aus = true; ev.push('frei'); } } } G.d = d; return ev; }
export const punktePumpe = (G) => [G.n > 0 && G.dicht / G.n >= 0.8, G.spritz <= 2, G.n <= 16];
// ===== Siphon: fest 0 = ab, 1 = handfest, über 1.25 = überdreht
export const neuerSiphon = () => ({ eimer: false, a: 1, b: 1, raus: false, drin: true, dreck: 1, ring: true, ringLos: false, hahn: false, lauf: 0, nass: 0, proben: 0, offen: false, zuFest: false, aus: false });
export function dreheMutter(G, k, w) { const ev = []; if (!G.drin) return ['leer']; if (G.hahn) return ['hahn']; const alt = G[k], neu = kl(alt + w / PI2 / (alt > 0.85 && w > 0 ? 2.6 : 1.4), 0, 1.45); G[k] = neu; if (!G.offen && neu < 0.6) { G.offen = true; if (!G.eimer) G.nass += 1; ev.push(G.eimer ? 'eimer' : 'nass'); } if (neu > 1.25 && alt <= 1.25) { G.zuFest = true; ev.push('knack'); } if (alt > 0 && neu === 0) ev.push('ab'); if (alt < 0.9 && neu >= 0.9 && w > 0) ev.push('fest'); return ev; }
export const loesbar = (G) => G.drin && G.a <= 0.02 && G.b <= 0.02;
export function zieheRaus(G) { if (!loesbar(G)) return false; G.drin = false; G.raus = true; G.ringLos = true; G.ring = false; return true; }
export function putze(G, weg) { G.dreck = Math.max(0, G.dreck - weg); return G.dreck; }
export function setzeEin(G) { if (!G.raus || G.dreck > 0.04) return false; G.raus = false; G.drin = true; return true; }
export const tropft = (G) => ({ a: G.a < 0.88 || G.a > 1.25 || !G.ring, b: G.b < 0.88 || G.b > 1.25 });
export function hahnAuf(G) { if (!G.drin) return false; G.hahn = !G.hahn; G.lauf = 0; if (G.hahn && G.offen) G.proben++; return true; }
export function siphonWeiter(G, dt) { if (!G.hahn || G.aus) return []; const t = tropft(G); G.lauf += dt; if (t.a || t.b) { G.undicht = true; if (!G.eimer) G.nass += dt * 0.3; } else if (G.offen && G.dreck <= 0.04 && G.lauf > 3.2) { G.aus = true; return ['dicht']; } return []; }
export const punkteSiphon = (G) => [G.nass < 0.5, !G.undicht, !G.zuFest]; export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
