// Bremsen: Anhalteweg = Reaktionsweg (v · t) + Bremsweg (v² : 2a). a in m/s² sind gerundete Richtwerte für ein Auto bei voller Bremsung.
export const BODEN = { trocken: ['☀️', 'Trocken', 7.5], nass: ['🌧️', 'Nass', 5.5], schnee: ['❄️', 'Schnee', 2.5] };
export const ms = (kmh) => kmh / 3.6;
export const wege = (kmh, boden, t = 1) => { const v = ms(kmh), r = v * t, b = v * v / 2 / BODEN[boden][2]; return { r, b, g: r + b }; };
export const restTempo = (kmh, boden, t, d) => { const v = ms(kmh), x = d - v * t, q = x <= 0 ? v * v : v * v - 2 * BODEN[boden][2] * x; return q <= 0 ? 0 : Math.sqrt(q) * 3.6; };
export function hoechst(boden, d, t = 1) { const a = BODEN[boden][2]; return (-a * t + Math.sqrt(a * a * t * t + 2 * a * d)) * 3.6; }
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), aus = (l) => l[ri(0, l.length - 1)];
// „Reicht es?“: klare Fälle, mindestens 2,5 m Unterschied
export function reichtFall(ja, vorher = '', t = 1) { for (;;) { const v = aus([30, 30, 50, 50, 70]), b = aus(['trocken', 'nass', 'schnee']), g = wege(v, b, t).g, d = Math.round(ja ? g + ri(3, 9) : g - Math.min(g * 0.45, ri(3, 12))), k = v + b; if (k !== vorher && Math.abs(d - g) >= 2.5 && d >= 8 && d <= 75) return { v, b, d, ja, k }; } }
export function tempoFall(i, t = 1) { const b = ['trocken', 'nass', 'schnee', 'trocken', 'schnee', 'nass'][i % 6], d = (b === 'schnee' ? ri(6, 14) * 3 : ri(5, 13) * 4) + (t > 1 ? 12 : 0); return { b, d, max: hoechst(b, d, t) }; }
export const punkte = (kmh, f) => (kmh > f.max ? 0 : Math.min(100, Math.round(100 * kmh / (Math.floor(f.max / 5) * 5))));
export const mitte = (l) => { const s = l.slice().sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
// 👑 Meister: wer am Steuer sitzt, reagiert verschieden schnell (Sekunden sind Annahmen fürs Rechnen)
export const LAGE = [['📱', 'Blick aufs Handy', 2], ['😴', 'Müde', 1.5], ['🙂', 'Ausgeruht', 1]];
