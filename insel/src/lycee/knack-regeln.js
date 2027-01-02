// „Geknackt!“: ein Passwort aus einem Profil erraten, ein eigenes aus Wörtern bauen und behalten, fremde Anmeldungen ablehnen. Reine Rechnung.
export const RUNDEN = {
  knack: { sy: '🔓', titel: 'Das Schloss', text: 'Rate das Passwort aus dem Profil.' },
  bau: { sy: '🧱', titel: 'Dein Schlüssel', text: 'Baue ein starkes Passwort und behalte es.' },
  wache: { sy: '📲', titel: 'Warst du das?', text: 'Eigene Anmeldung ja, fremde nein.' },
};
export const ZEICHEN = ['!', '?', '.', '*', '#', '&'];
const TIERE = ['Rocky', 'Mimi', 'Luna', 'Bello'], HOBBYS = ['Skaten', 'Tanzen', 'Judo', 'Gitarre'], ORTE = ['Echternach', 'Diekirch', 'Mersch', 'Wiltz'], FREMD = ['Kaktus', 'Ballon', 'Senf', 'Wolke', 'Anker', 'Zebra'];
export const mischen = (l, z = Math.random) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wahl = (l, z) => l[Math.floor(z() * l.length)];
// Ein erfundenes Profil mit Passwort: ein Wort und eine Zahl aus dem Profil, dazu ein Zeichen am Ende
export function profil(name, z = Math.random) {
  const tier = wahl(TIERE, z), hobby = wahl(HOBBYS, z), ort = wahl(ORTE, z), jahr = String(2010 + Math.floor(z() * 4)), tag = 10 + Math.floor(z() * 18), monat = 1 + Math.floor(z() * 9), nr = String(11 + Math.floor(z() * 80)), datum = tag + '0' + monat;
  const worte = [tier, hobby, ort], zahlen = [jahr, datum, nr], andere = mischen(['1234', '0000', '2580', '5555', '7777', '4321'], z).slice(0, 3);
  return { name, tier, hobby, ort, jahr, tag, monat, nr, raeder: [mischen([...worte, ...mischen(FREMD, z).slice(0, 3)], z), mischen([...zahlen, ...andere], z), ZEICHEN.slice()], code: [wahl(worte, z), wahl(zahlen, z), ZEICHEN[z() < 0.7 ? 0 : 1]] };
}
export const treffer = (p, l) => p.code.map((c, i) => c === l[i]);
export const VERSUCHE = 5;   // bis dahin zählt es als schnell geknackt
export const punkteKnack = (v) => [v[0] > 0 && v[0] <= VERSUCHE, v[1] === 1, v[2] > 0 && v[2] <= VERSUCHE];
// Bauen: So viele Möglichkeiten muss ein Programm je Teil durchprobieren. Zufallswort aus einer Liste mit 7776 Wörtern, Persönliches und Bekanntes aus einer Liste mit 50.
export const PERSOENLICH = ['Rocky', '2011', 'Skaten'], BEKANNT = ['Passwort', '123456'], ZUFALL = ['Kaktus', 'Ballon', 'Ruder', 'Senf', 'Zebra', 'Anker', 'Flöte'];
export const TEMPO = 1e6, PLAETZE = 5;
export const sekunden = (l) => (l.length ? l.reduce((a, w) => a * (ZUFALL.includes(w) ? 7776 : 50), 1) / TEMPO : 0);
export const JAHR = 31557600, STARK = 100 * JAHR;
export function dauer(s) { if (s < 1) return ['sofort', 0]; for (const [n, d] of [['jahre', JAHR], ['tage', 86400], ['stunden', 3600], ['minuten', 60], ['sekunden', 1]]) if (s >= d * (n === 'sekunden' ? 1 : 2)) return [n, Math.floor(s / d)]; return ['sekunden', Math.floor(s)]; }
export const punkteBau = (l, fehler) => [sekunden(l) >= STARK, l.length > 0 && l.every((w) => ZUFALL.includes(w)), fehler === 0];
// Wache: Ablauf. eigen = selbst gestartet (Zahl auf dem Laptop) · flut = viele fremde hintereinander
export const ABLAUF = [{ art: 'eigen' }, { art: 'fremd' }, { art: 'eigen', davor: true }, { art: 'flut', n: 4 }, { art: 'aendern' }];
export const zweiZahlen = (z = Math.random) => { const a = 10 + Math.floor(z() * 90); let b = a; while (b === a) b = 10 + Math.floor(z() * 90); return [a, b]; };
export const punkteWache = (w) => [w.eigenJa === w.eigen && w.eigen > 0, w.fremdJa === 0, !!w.neu];
export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
