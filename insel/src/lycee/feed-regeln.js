// „Feed-Maschine“: wie ein Video-Feed Leute hält. Runde 1 bedient man die Maschine, Runde 2 erzieht man sie, Runde 3 steigt man aus. Ohne Grafik.
export const ARTEN = { tier: ['🐱', 'Haustiere'], sport: ['🏀', 'Sport'], drama: ['😱', 'Drama'], spiegel: ['🪞', 'Aussehen'], essen: ['🍕', 'Pizza'], musik: ['🎵', 'Musik'], kunst: ['✏️', 'Zeichnungen'], wissen: ['🪐', 'Wissen'] }, ALLE = Object.keys(ARTEN);
export const RUNDEN = { maschine: { sy: '🎛️', titel: 'Du bist der Feed', text: 'Halte jemanden am Handy, so lange du kannst.' }, zucht: { sy: '🧲', titel: 'Feed erziehen', text: 'Bring deinem Feed bei, was du sehen willst.' }, raus: { sy: '🚪', titel: 'Rechtzeitig raus', text: 'Nur so viele Videos, wie du dir vornimmst.' } };
const mische = (l, z) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const uhr = (m) => { const x = ((Math.floor(m) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
// ===== Runde 1: Uhr in Minuten, drang = Lust aufzuhören (bei 1 legt die Person das Handy weg)
export const START = 21.5 * 60, WILL = 22 * 60, ENDE = 25 * 60;
export function neueMaschine(z = Math.random) { const l = mische(ALLE, z), I = {}; l.forEach((a, i) => { I[a] = (i < 2 ? 0.8 : i < 5 ? 0.5 : 0.22) + (a === 'drama' ? 0.2 : a === 'spiegel' ? 0.1 : 0); }); return { uhr: START, ph: 'start', I, satt: Object.fromEntries(ALLE.map((a) => [a, 0])), drang: 0.3, jetzt: null, t: 0, dauer: 0, zug: 0, naechst: null, auto: false, pings: 0, wegT: 0, daten: {}, summe: {}, n: 0, aus: false, luecke: 0 }; }
export function sende(G, a) { if (G.aus || G.ph === 'weg' || !ARTEN[a]) return false; G.naechst = a; return true; }
function los(G) { const a = G.naechst; G.naechst = null; G.jetzt = a; G.zug = Math.max(0.05, Math.min(1, G.I[a] * (1 - G.satt[a]))); G.dauer = 1.1 + 4.4 * G.zug; G.t = 0; G.ph = 'schaut'; G.n++; }
export function ping(G) { if (G.ph !== 'weg' || G.pings >= 3) return false; G.pings++; G.drang = 0.3 + 0.17 * G.pings; G.ph = 'pause'; G.luecke = 0; return true; }
export function weiter(G, dt) { if (G.aus) return null; const muede = (G.uhr - START) / (ENDE - START); let e = null;
  if (G.ph === 'start') { if (!G.naechst) return null; los(G); return 'neu'; } if (G.ph === 'weg') { G.wegT += dt; if (G.wegT > 6) { G.aus = true; e = 'aus'; } return e; } G.uhr += dt * 2.1; if (G.uhr >= ENDE) { G.aus = true; return 'aus'; }
  if (G.ph === 'schaut') { G.t += dt; G.drang += dt * (0.05 + muede * 0.05 - 0.075 * G.zug); if (G.t >= G.dauer) { const a = G.jetzt; G.daten[a] = G.dauer; G.summe[a] = (G.summe[a] || 0) + G.dauer; for (const b of ALLE) G.satt[b] = b === a ? Math.min(0.8, G.satt[b] + 0.34) : G.satt[b] * 0.78; G.drang += 0.2 - 0.36 * G.zug; G.ph = 'pause'; G.luecke = 0; e = 'fertig'; if (G.auto && G.naechst) los(G); } }
  else { G.luecke += dt; G.drang += dt * (G.auto ? 0.1 : 0.17) * (1 + muede); if (G.naechst && G.luecke > (G.auto ? 0.15 : 0.9)) { los(G); e = 'neu'; } }
  G.drang = Math.max(0, G.drang); if (G.drang >= 1) { G.ph = 'weg'; G.wegT = 0; G.naechst = null; G.jetzt = null; e = 'weg'; } return e; }
export const sterneMaschine = (G) => (G.uhr >= 23.75 * 60 ? 3 : G.uhr >= 22.75 * 60 ? 2 : 1);
// ===== Runde 2: Gewichte je Thema; wie lange man bleibt, zählt
export const ZAHL = 18;
export function neuerFeed(z = Math.random) { const will = mische(['sport', 'musik', 'kunst', 'wissen', 'tier', 'essen'], z).slice(0, 2), g = Object.fromEntries(ALLE.map((a) => [a, 1])); g.drama = 3; g.spiegel = 2.4; for (const a of will) g[a] = 0.8; const G = { will, g, start: { ...g }, liste: [], z, jetzt: null, aus: false }; zieh(G); return G; }
export const anteil = (G, a, g = G.g) => g[a] / ALLE.reduce((s, b) => s + g[b], 0);
function zieh(G) { let x = G.z() * ALLE.reduce((s, b) => s + G.g[b], 0); const vor = G.liste.slice(-2); let a = ALLE.find((b) => (x -= G.g[b]) <= 0) || ALLE[0]; if (vor.length === 2 && vor[0] === a && vor[1] === a) { const r = ALLE.filter((b) => b !== a); let y = G.z() * r.reduce((s, b) => s + G.g[b], 0); a = r.find((b) => (y -= G.g[b]) <= 0) || r[0]; } G.jetzt = a; G.liste.push(a); }
export function wisch(G, sek, nein = false) { const a = G.jetzt, f = nein ? 0.2 : sek < 1.3 ? 0.55 : sek < 3.5 ? 1.05 : sek < 6 ? 1.75 : 1.95; G.g[a] = Math.max(0.05, Math.min(9, G.g[a] * f)); if (G.liste.length >= ZAHL) { G.aus = true; return f; } zieh(G); return f; }
export const treffer = (G) => G.liste.slice(-6).filter((a) => G.will.includes(a)).length;
export const sterneZucht = (G) => (treffer(G) >= 4 ? 3 : treffer(G) >= 2 ? 2 : 1);
// ===== Runde 3: 0 = ohne Plan (danach schätzen), 1 = mit Plan, 2 = mit Plan, Autoplay und Nachricht
export const FALLEN = [{ auto: 0, ping: false }, { auto: 0, ping: false }, { auto: 4, ping: true }], AB_WANN = 5;
export function neuerAusstieg(z = Math.random) { return { i: 0, lauf: [], plan: 5, n: 0, folge: [], z }; }
export function beginn(G) { const l = mische(['tier', 'sport', 'essen', 'musik', 'kunst', 'wissen', 'spiegel'], G.z); G.folge = Array.from({ length: 60 }, (_, i) => (G.i > 0 && (i === G.plan - 1 || i === G.plan) ? 'drama' : l[i % l.length])); G.n = 1; }
export const clip = (G) => G.folge[Math.min(G.folge.length - 1, G.n - 1)];
export function weggelegt(G) { const r = { plan: G.i ? G.plan : null, ist: G.n, schaetz: null, ping: false }; G.lauf.push(r); return r; }
export const geschafft = (r) => r.plan !== null && r.ist <= r.plan && !r.ping;
export const sterneRaus = (G) => 1 + G.lauf.filter(geschafft).length;
