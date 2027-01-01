// Daten und Rechnung für „Mein Monat“ (monat.js). Alle Beträge sind Beispiele, keine Empfehlungen. Beträge in Cent.
export const LAGEN = [
  { id: 'taschen', sy: '🎒', name: 'Taschengeld', ein: 6000, fest: [['Handy', 1000]], tag: 50, ziel: ['Konzertkarte', 1500], schritt: 100 },
  { id: 'lehre', sy: '🛠️', name: 'Erster Lohn', ein: 110000, fest: [['Beitrag zu Hause', 25000], ['Versicherung', 3000], ['Handy', 2000]], tag: 900, ziel: ['Führerschein', 20000], schritt: 1000 },
  { id: 'wohnung', sy: '🔑', name: 'Eigene Wohnung', ein: 230000, fest: [['Miete', 105000], ['Strom, Wasser, Internet', 18000], ['Versicherungen', 9000], ['Handy', 2000]], tag: 1400, ziel: ['Urlaub', 15000], schritt: 1000 },
];
export const TOEPFE = [['alltag', '🥪', 'Alltag'], ['spass', '🎧', 'Freizeit'], ['ziel', '🎯', 'Sparziel'], ['reserve', '☂️', 'Reserve']];
// k = Kosten in Euro je Lage (null: kommt dort nicht vor, negativ: Geld kommt herein), m = Stimmung, s = spätere Karte
export const KARTEN = [
  { id: 'geb', sy: '🎂', t: 'Eine Freundin hat Geburtstag.', o: [{ t: 'Etwas kaufen', k: [10, 30, 40], m: 8 }, { t: 'Etwas selbst machen', k: [2, 5, 8], m: 6 }, { t: 'Nur gratulieren', k: 0, m: -3 }] },
  { id: 'display', sy: '📱', t: 'Dein Display ist gesprungen.', o: [{ t: 'Reparieren lassen', k: [15, 110, 110], m: 4 }, { t: 'Billig-Set kaufen', k: [5, 15, 15], m: 1, s: 'display2' }, { t: 'So weiterbenutzen', k: 0, m: -8 }] },
  { id: 'schuhe', sy: '👟', t: 'Deine Lieblingsschuhe sind heute 40 % billiger.', o: [{ t: 'Sofort kaufen', k: [18, 60, 60], m: 8 }, { t: 'Zwei Nächte drüber schlafen', k: 0, m: 0, s: 'schuhe2' }, { t: 'Nicht kaufen', k: 0, m: -3 }] },
  { id: 'raten', sy: '✨', t: 'Neues Handy: „0 € heute, 24 × 45 €“.', o: [{ t: 'Auf Raten nehmen', k: [null, 45, 45], m: 9, s: 'raten2' }, { t: 'Gebraucht kaufen', k: [null, 150, 150], m: 6 }, { t: 'Das alte behalten', k: 0, m: -3 }] },
  { id: 'kiste', sy: '🎮', t: 'In deinem Spiel gibt es heute eine Überraschungskiste.', o: [{ t: 'Kaufen', k: [5, 5, 5], m: 4, s: 'kiste2' }, { t: 'Lassen', k: 0, m: -1 }] },
  { id: 'pizza', sy: '🍕', t: 'Die anderen bestellen Pizza.', o: [{ t: 'Mitbestellen', k: [6, 14, 16], m: 6 }, { t: 'Zusammen kochen', k: [3, 7, 9], m: 7 }, { t: 'Heute nicht', k: 0, m: -4 }] },
  { id: 'wasch', sy: '🧺', t: 'Die Waschmaschine ist kaputt.', o: [{ t: 'Reparieren lassen', k: [null, null, 120], m: 1 }, { t: 'Gebrauchte kaufen', k: [null, null, 200], m: 3 }, { t: 'In den Waschsalon gehen', k: [null, null, 35], m: -5, s: 'wasch2' }] },
  { id: 'arzt', sy: '🦷', t: 'Eine Rechnung vom Zahnarzt.', o: [{ t: 'Zahlen und bei der Kasse einreichen', k: [null, 60, 75], m: 1, s: 'arzt2' }, { t: 'Erst einmal liegen lassen', k: 0, m: -4, s: 'arzt3' }] },
  { id: 'abo', sy: '🎬', t: 'Du hast ein Probe-Abo vergessen. Jetzt kostet es.', o: [{ t: 'Zahlen und kündigen', k: [4, 12, 12], m: 0 }, { t: 'Weiterlaufen lassen', k: [4, 12, 12], m: 3, s: 'abo2' }] },
  { id: 'job', sy: '🧰', t: 'Du kannst am Samstag aushelfen.', o: [{ t: 'Zusagen', k: [-10, -60, -60], m: -4 }, { t: 'Lieber frei haben', k: 0, m: 5 }] },
  { id: 'ausflug', sy: '🎢', t: 'Am Wochenende fahren alle in den Freizeitpark.', o: [{ t: 'Mitfahren', k: [12, 40, 45], m: 10 }, { t: 'Etwas Günstigeres vorschlagen', k: [2, 6, 6], m: 6 }, { t: 'Zu Hause bleiben', k: 0, m: -6 }] },
  { id: 'leihen', sy: '🤝', t: 'Ein Freund will sich Geld leihen.', o: [{ t: 'Alles leihen', k: [6, 50, 50], m: 3, s: 'leihen2' }, { t: 'Die Hälfte leihen', k: [3, 25, 25], m: 2, s: 'leihen3' }, { t: 'Nein sagen', k: 0, m: -3 }] },
  { id: 'jacke', sy: '🧥', t: 'Der Reißverschluss deiner Winterjacke ist hin.', o: [{ t: 'Neue Jacke', k: [18, 80, 80], m: 5 }, { t: 'Reißverschluss ersetzen lassen', k: [6, 20, 20], m: 3 }, { t: 'Offen tragen', k: 0, m: -7 }] },
];
export const SPAETER = {
  display2: { sy: '📱', t: 'Das Billig-Set hat nicht gehalten. Das Display flackert.', o: [{ t: 'Jetzt richtig reparieren', k: [15, 110, 110], m: 2 }, { t: 'Damit leben', k: 0, m: -7 }] },
  schuhe2: { sy: '👟', t: 'Zwei Nächte später: Willst du die Schuhe noch?', o: [{ t: 'Ja, kaufen', k: [18, 60, 60], m: 10 }, { t: 'Eigentlich nicht', k: 0, m: 5 }] },
  raten2: { sy: '✨', t: 'Die nächste Rate ist fällig. Zusammen werden es 1080 €.', o: [{ t: 'Rate zahlen', k: [null, 45, 45], m: -4 }] },
  kiste2: { sy: '🎮', t: 'In der Kiste war nichts Besonderes. Noch eine?', o: [{ t: 'Noch eine', k: [5, 5, 5], m: -2 }, { t: 'Schluss damit', k: 0, m: 3 }] },
  wasch2: { sy: '🧺', t: 'Schon wieder Waschtag.', o: [{ t: 'Waschsalon', k: [null, null, 35], m: -4 }, { t: 'Doch reparieren lassen', k: [null, null, 120], m: 2 }] },
  arzt2: { sy: '💌', t: 'Die Krankenkasse hat einen Teil zurückgezahlt.', o: [{ t: 'Geld einteilen', k: [null, -45, -55], m: 4 }] },
  arzt3: { sy: '📮', t: 'Die Mahnung ist da. Jetzt kommt eine Gebühr dazu.', o: [{ t: 'Zahlen', k: [null, 75, 90], m: -3 }] },
  abo2: { sy: '🎬', t: 'Das Abo läuft weiter. Geschaut hast du kaum.', o: [{ t: 'Jetzt kündigen', k: 0, m: 2 }, { t: 'Behalten und zahlen', k: [4, 12, 12], m: 0 }] },
  leihen2: { sy: '🤝', t: 'Dein Freund gibt dir erst die Hälfte zurück.', o: [{ t: 'Geld einteilen', k: [-3, -25, -25], m: -2 }] },
  leihen3: { sy: '🤝', t: 'Dein Freund zahlt dir alles zurück.', o: [{ t: 'Geld einteilen', k: [-3, -25, -25], m: 3 }] },
};
export const TAGE = [3, 7, 11, 16, 20, 25];
export const kosten = (o, li) => (Array.isArray(o.k) ? o.k[li] : o.k) * 100;
export const passt = (k, li) => k.o.every((o) => !Array.isArray(o.k) || o.k[li] !== null);
export const frei = (L) => L.ein - L.fest.reduce((a, x) => a + x[1], 0);
export function karten(li, zufall = Math.random) { const l = KARTEN.filter((k) => passt(k, li)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } const nur = l.filter((k) => li === 2 ? k.id === 'wasch' : li === 1 ? k.id === 'raten' : 0); return [...new Set([...nur, ...l])].slice(0, 6).sort(() => zufall() - 0.5); }
// Tageskosten: erst Alltag, dann Reserve, Freizeit, Sparziel. Was fehlt, wird geliehen.
export function tagZahlen(t, betrag) { let r = betrag; for (const id of ['alltag', 'reserve', 'spass', 'ziel']) { const n = Math.min(r, t[id]); t[id] -= n; r -= n; } t.schuld += r; return t; }
export const euro = (c) => { const a = Math.abs(c); return (c < 0 ? '−' : '') + (a % 100 ? (a / 100).toFixed(2).replace('.', ',') : String(a / 100)) + '\u00a0€'; };

export const JAHR = [['🥤', 'Ein Getränk für 2,50 €, an 180 Schultagen', 250, 180], ['🎬', 'Ein Abo für 12 € im Monat', 1200, 12], ['🍔', 'Jede Woche einmal Essen bestellen, 14 €', 1400, 52], ['🎮', 'Jede Woche 5 € im Spiel', 500, 52], ['🍫', 'Jeden Tag 1 € am Automaten', 100, 365], ['☕', 'Jeden Tag 2 € für etwas unterwegs', 200, 365], ['🐷', 'Jede Woche 10 € sparen', 1000, 52], ['🎧', 'Zwei Abos zu je 9 € im Monat', 1800, 12], ['🚿', 'Statt Flaschen: Leitungswasser, 1,50 € gespart an 180 Tagen', 150, 180]];
const eins = (l, z) => l[Math.floor(z() * l.length)];
// Zwei Angebote: { frage, a: [Text, Rechnung, Wert], b, w: Merksatz }
export function angebot(z = Math.random, alt = -1) {
  const arten = [
    () => { const g1 = eins([200, 250, 300], z), g2 = eins([400, 500, 600], z), p = eins([80, 90, 120], z), q = p * eins([0.8, 1.2], z), a = Math.round(p * g1 / 1000) * 10, b = Math.round(q * g2 / 1000) * 10; return { frage: 'Du kaufst Müsli.', a: [g1 + ' g für ' + euro(a), a * 100 / g1], b: [g2 + ' g für ' + euro(b), b * 100 / g2], je: 'pro 100 g', w: 'Groß heißt nicht immer günstig. Der Preis pro 100 g zeigt es.' }; },
    () => { const p = eins([1000, 1500, 2000], z), r = eins([25, 40], z); return { frage: 'Du brauchst 3 T-Shirts zu ' + euro(p) + '.', a: ['3 nehmen, 2 bezahlen', p * 2], b: [r + ' % auf alles', p * 3 * (100 - r) / 100], je: 'alles zusammen', w: '„3 für 2“ sind rund 33 % weniger. Aber nur, wenn du wirklich 3 brauchst.' }; },
    () => { const m = eins([600, 800, 1000], z), j = m * eins([9, 14], z); return { frage: 'Du willst das Abo ein Jahr lang.', a: [euro(m) + ' im Monat', m * 12], b: [euro(j) + ' im Jahr', j], je: 'im Jahr', w: 'Mal 12 rechnen, dann vergleichen.' }; },
    () => { const p = eins([5000, 10000, 20000], z); return { frage: 'Ein Spiel kostet ' + euro(p) + '.', a: ['30 % Rabatt', p * 0.7], b: ['20 %, dann noch 10 %', p * 0.8 * 0.9], je: 'am Ende', w: 'Der zweite Rabatt gilt nur noch für den kleineren Preis.' }; },
    () => { const p = eins([24000, 36000], z), r = p / 12 * eins([1.25, 1.1], z); return { frage: 'Ein Fahrrad:', a: ['einmal ' + euro(p), p], b: ['12 Raten zu ' + euro(r), r * 12], je: 'alles zusammen', w: 'Kleine Raten sehen harmlos aus. Zusammenzählen hilft.' }; },
    () => { const n = eins([6, 10], z), p = eins([80, 100], z), g = p * n * eins([0.75, 1.15], z); return { frage: 'Du brauchst ' + n + ' Flaschen Wasser.', a: ['einzeln, ' + euro(p) + ' pro Stück', p * n], b: ['Pack mit ' + n + ' für ' + euro(g), g], je: 'für ' + n + ' Flaschen', w: 'Ein Pack ist nicht automatisch billiger. Kurz mal rechnen.' }; },
  ], l = arten.map((x, i) => i).filter((i) => i !== alt), i = eins(l, z), x = arten[i](); return { art: i, ...x, dreh: z() < 0.5, besser: x.a[1] < x.b[1] ? 'a' : 'b' };
}
