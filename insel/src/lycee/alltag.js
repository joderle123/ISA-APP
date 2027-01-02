// Zusammenhang ohne Geschichte: „Fürs echte Leben“ in sechs Bereichen, Jetons für Lernaktivitäten, Meisterstücke im Sport.
// Regeln (Lehrperson, 1.1.2027): Alltagsaufgaben sind Lernen → beim ersten Schaffen 1 Jeton, bei drei Sternen noch einer.
// Sport gibt keine Jetons; für wirklich schwere Leistungen gibt es ein Teil, das man sonst nirgends bekommt.
// Spielstand: S.merke.alltagJ = { spiel: { runde: 1|2 } } (schon belohnt), S.merke.schwer = { id: true }
import { LEBEN, stufeVon, sterneVon } from './leben-sterne.js';
export const GEBIETE = [
  { id: 'leute', sy: '🗣️', name: 'Unter Leuten', satz: 'Einkaufen, anrufen, auftreten', spiele: ['besorg', 'auftritt', 'gespraech', 'vortrag', 'laden', 'service', 'hundtreff', 'baby', 'gesicht', 'ohr', 'kanu', 'knips', 'tischrunde'], teil: { id: 'g_baguette', art: 'ruecken', wert: 'baguette', farbe: '#b98a55', sy: '🥖', name: 'Rucksack „Boulangerie“' } },
  { id: 'geld', sy: '💶', name: 'Geld', satz: 'Bezahlen, einteilen, schätzen', spiele: ['bancomat', 'kasse', 'monat', 'augen', 'markt'], teil: { id: 'g_schwein', art: 'ruecken', wert: 'sparschwein', farbe: '#f3a6b8', sy: '🐷', name: 'Sparschwein für den Rücken' } },
  { id: 'haus', sy: '🏠', name: 'Zuhause', satz: 'Kochen, waschen, bauen, reparieren', spiele: ['kueche', 'kuehl', 'waesche', 'strom', 'zimmer', 'bau', 'band', 'wohnung', 'umzug', 'hemd', 'regal', 'maler', 'rohr', 'koch', 'brief'], teil: { id: 'g_koch', art: 'kopf', wert: 'kochmuetze', farbe: '#fbfaf5', sy: '👨‍🍳', name: 'Kochmütze' } },
  { id: 'weg', sy: '🚏', name: 'Unterwegs', satz: 'Bus, Karte, Rad, Auto', spiele: ['fahrt', 'posten', 'rad', 'brems', 'packen', 'flug', 'fuehrer', 'morgen', 'radweg'], teil: { id: 'g_helm', art: 'kopf', wert: 'helm', farbe: '#2f6fd0', sy: '⛑️', name: 'Helm „Straßenprofi“' } },
  { id: 'koerper', sy: '🫁', name: 'Körper und Kopf', satz: 'Runterkommen, schlafen, dranbleiben', spiele: ['ruhe', 'fokus', 'wunde', 'schlaf', 'sauber', 'palast', 'feed'], teil: { id: 'g_matte', art: 'ruecken', wert: 'matte', farbe: '#7a5bd0', sy: '🧘', name: 'Sportmatte für den Rücken' } },
  { id: 'beruf', sy: '🧰', name: 'Arbeit und Beruf', satz: 'Einen ganzen Arbeitstag mitmachen', spiele: ['beruf'], teil: { id: 'g_bauhelm', art: 'kopf', wert: 'helm', farbe: '#ffcb52', sy: '👷', name: 'Gelber Arbeitshelm' } },
  { id: 'not', sy: '🚨', name: 'Notfall und Sicherheit', satz: 'Helfen, melden, Betrug erkennen', spiele: ['herz', 'seitenlage', 'notruf', 'feuer', 'falle', 'knack'], teil: { id: 'g_sani', art: 'ruecken', wert: 'sani', farbe: '#1f9d63', sy: '➕', name: 'Erste-Hilfe-Rucksack' } },
];
export const MEISTERSTUECKE = [
  { id: 'dreier', tu: 'korb', sy: '🏀', was: 'Dreier: 5 von 5 in einer Runde', teil: { art: 'kopf', wert: 'stirnband', farbe: '#ff5a1f', sy: '🔥', name: 'Stirnband „Heiße Hand“' } },
  { id: 'basket5', tu: 'basket5', sy: '🏀', was: 'Basketball 5 gegen 5: starke Gäste mit 10 Punkten Abstand schlagen', teil: { art: 'ruecken', wert: 'ballnetz', farbe: '#e8762c', sy: '🏀', name: 'Ballnetz „Basketball“' } },
  { id: 'fuss', tu: 'fussball5', sy: '⚽', was: 'Fußball 5 gegen 5: selbst 3 Tore schießen und ohne Gegentor gewinnen', teil: { art: 'ruecken', wert: 'jetpack', farbe: '#ffc83d', sy: '🚀', name: 'Goldener Jetpack' } },
  { id: 'elf', tu: 'elfmeter', sy: '🥅', was: 'Elfmeter: dreimal nacheinander 5 von 5', teil: { art: 'ruecken', wert: 'ballnetz', farbe: '#f4f4f0', sy: '⚽', name: 'Ballnetz „Eiskalt“' } },
  { id: 'volley', tu: 'volley', sy: '🏐', was: 'Volleyball: einen Satz gewinnen und höchstens 7 Punkte abgeben', teil: { art: 'ruecken', wert: 'fluegel', farbe: '#ffc83d', sy: '🕊️', name: 'Goldene Flügel' } },
  { id: 'tt', tu: 'tischtennis', sy: '🏓', was: 'Tischtennis: gewinnen und höchstens 3 Punkte abgeben', teil: { art: 'ruecken', wert: 'schlaeger', farbe: '#d6332f', sy: '🏓', name: 'Zwei Schläger, gekreuzt' } },
  { id: 'kicker', tu: 'kicker', sy: '⚽', was: 'Tischkicker: ohne Gegentor gewinnen', teil: { art: 'ruecken', wert: 'panzer', farbe: '#ffc83d', sy: '🐢', name: 'Goldener Panzer „Hinten dicht“' } },
  { id: 'billard', tu: 'billard', sy: '🎱', was: 'Billard: gewinnen und dabei 5 Kugeln am Stück versenken', teil: { art: 'ruecken', wert: 'queue', farbe: '#7a3f22', sy: '🎱', name: 'Zwei Queues, gekreuzt' } },
  { id: 'darts', tu: 'darts', sy: '🎯', was: 'Darts: gewinnen mit mindestens 60 Punkten im Schnitt', teil: { art: 'ruecken', wert: 'zielscheibe', farbe: '#1f7a4a', sy: '🎯', name: 'Schild „Zielscheibe“' } },
  { id: 'turnier', tu: 'turnier', sy: '🏆', was: 'Pausen-Turnier: in drei verschiedenen Spielen gewinnen', teil: { art: 'kopf', wert: 'lorbeer', farbe: '#e8b93a', sy: '🏆', name: 'Goldener Lorbeerkranz' } },
];
export const MANTEL_AB = 6, MANTEL = { art: 'ruecken', wert: 'umhang', farbe: '#d99a1c', sy: '🦸', name: 'Goldener Umhang' };
const stand = (merke, id) => ((merke || {})[id] || {}).best || {};
export const geschafft = (merke, id) => Math.min(LEBEN[id], Object.values(stand(merke, id)).filter((x) => stufeVon(id, x) >= 1).length);
export const gebietStand = (merke, g) => [g.spiele.reduce((a, id) => a + geschafft(merke, id), 0), g.spiele.reduce((a, id) => a + LEBEN[id], 0)];
// Was einmal verdient ist, bleibt: merke.gebietDa = { bereich: true }. Kommt später ein Spiel dazu, geht kein Teil verloren.
const SPAETER = ['beruf', 'wohnung', 'gespraech', 'feuer', 'bancomat', 'seitenlage', 'flug', 'umzug', 'hemd', 'service', 'hundtreff', 'regal', 'vortrag', 'knack', 'brief', 'tischrunde', 'radweg', 'knips', 'markt', 'koch', 'rohr', 'kanu', 'feed', 'maler', 'palast', 'ohr', 'morgen', 'gesicht', 'sauber', 'schlaf', 'wunde', 'fokus', 'baby', 'ruhe'];   // kamen dazu, bevor gebietDa gemerkt wurde
const voll = (merke, g, ohne = []) => g.spiele.every((id) => ohne.includes(id) || geschafft(merke, id) >= LEBEN[id]);
export const gebietFertig = (merke, g) => !!((merke || {}).gebietDa || {})[g.id] || voll(merke, g);
function gebieteMerken(merke) { const erst = !merke.gebietDa, D = merke.gebietDa = merke.gebietDa || {}; for (const g of GEBIETE) if (!D[g.id] && voll(merke, g, erst ? SPAETER : [])) D[g.id] = true; }
export const schwerZahl = (merke) => MEISTERSTUECKE.filter((x) => ((merke || {}).schwer || {})[x.id]).length;
// Alles, was Jetons gibt: die Alltagsspiele und die Denkspiele mit Sternen
const runden = (merke) => [...Object.keys(LEBEN).map((id) => [id, stand(merke, id), (x) => stufeVon(id, x)]),
  ['lux', stand(merke, 'lux'), (x) => (x <= 3 ? x : 0)], ['globus', stand(merke, 'globus'), (x) => (x >= 12 ? 3 : x >= 7 ? 1 : 0)],
  ['bruecke', ((merke || {}).bruecke || {}).st || {}, (x) => x], ['robo', ((merke || {}).robo || {}).st || {}, (x) => x]];
// Neu verdiente Jetons seit dem letzten Speichern: { n, meister, nachtrag }. Ändert merke.alltagJ.
// „Heute“: drei Dinge aus drei Bereichen (Leute · Alltag · Körper und Kopf), jeden Tag neu. Geschafft = heute mindestens ein neuer Stern.
// Keine Serie und kein Verlust beim Auslassen. merke.drei = { t: Tag, ids, ab: { spiel: Sterne am Morgen }, n: schon geschafft }
export const TAG_JETONS = 2;
const heuteKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export function drei(merke, t = heuteKey()) {
  let D = merke.drei;
  if (!D || D.t !== t) {
    let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; const ids = [], G = (id) => GEBIETE.find((g) => g.id === id), offen = (l) => l.filter((id) => !ids.includes(id) && sterneVon(merke, id) < LEBEN[id] * 3);
    for (const g of [G('leute'), G(['haus', 'geld', 'weg', 'not'][h % 4]), G('koerper')]) { let l = offen(g.spiele); if (!l.length) l = offen(GEBIETE.flatMap((x) => x.spiele)); const neu = l.filter((id) => !sterneVon(merke, id)); if (neu.length) l = neu; if (l.length) ids.push(l[(h >>> 3) % l.length]); }
    D = merke.drei = { t, ids, ab: Object.fromEntries(ids.map((id) => [id, sterneVon(merke, id)])), n: 0 };
  }
  return D.ids.map((id) => { const g = GEBIETE.find((x) => x.spiele.includes(id)); return { id, sy: g.sy, name: g.name, ok: sterneVon(merke, id) > D.ab[id] }; });
}
export function alltagJetons(merke) {
  gebieteMerken(merke); const H = drei(merke), hn = H.filter((x) => x.ok).length, tag = hn > merke.drei.n ? { n: hn, von: H.length } : null; merke.drei.n = Math.max(merke.drei.n, hn);
  const erst = !merke.alltagJ, J = merke.alltagJ = merke.alltagJ || {}; let n = 0, meister = false;
  for (const [id, b, stufe] of runden(merke)) for (const [k, x] of Object.entries(b)) {
    if (typeof x !== 'number') continue; const s = stufe(x), soll = s >= 3 ? 2 : s >= 1 ? 1 : 0, alt = (J[id] || {})[k] || 0;
    if (soll > alt) { (J[id] = J[id] || {})[k] = soll; n += soll - alt; if (soll === 2) meister = true; }
  }
  return { n, meister, nachtrag: erst && n > 2, tag };
}

// Was man in jedem Spiel übt, als kurzer Satz für „Mein Jahr“. Bedeutet: im Spiel in allen Runden geschafft.
export const UEBT = {
  besorg: 'Auf Französisch einkaufen und nachfragen',
  auftritt: 'Abstand, Blick und Haltung steuern',
  gespraech: 'Ein Vorstellungsgespräch führen',
  vortrag: 'Vor einer Klasse sprechen',
  laden: 'Bestellungen auf Französisch verstehen',
  service: 'Gäste bedienen, ohne den Überblick zu verlieren',
  hundtreff: 'Einen fremden Hund richtig einschätzen',
  baby: 'Zeichen eines Babys verstehen',
  gesicht: 'Gesichter genauer lesen',
  ohr: 'Zuhören, sodass andere weiterreden',
  kanu: 'Zu zweit im gleichen Takt arbeiten',
  knips: 'Ein gutes Foto für eine Bewerbung machen',
  tischrunde: 'Eine Gesprächsrunde leiten',
  bancomat: 'Sicher Geld abheben',
  kasse: 'Rückgeld im Kopf rechnen',
  monat: 'Mit Geld einen Monat auskommen',
  augen: 'Mengen und Längen schätzen',
  markt: 'Preise wirklich vergleichen',
  kueche: 'Ein Rezept umrechnen und abwiegen',
  kuehl: 'Erkennen, was noch essbar ist',
  waesche: 'Wäsche sortieren und richtig waschen',
  strom: 'Einen einfachen Stromkreis bauen',
  zimmer: 'Ein Zimmer nach Maß planen',
  bau: 'Möbel nach Plan aufbauen',
  band: 'Abfall richtig trennen',
  wohnung: 'Mängel finden, bevor du unterschreibst',
  umzug: 'Schwer heben, ohne den Rücken zu belasten',
  hemd: 'Hemd bügeln, Knopf annähen, Krawatte binden',
  regal: 'Ein Regal sicher an die Wand schrauben',
  maler: 'Eine Wand sauber streichen',
  beruf: 'Einen Arbeitstag in Garage, Salon oder Backstube schaffen',
  rohr: 'Wasser abstellen und den Siphon reinigen',
  koch: 'Mehreres zugleich fertig kochen',
  brief: 'Briefe einordnen, bezahlen, kündigen',
  knack: 'Starke Passwörter bauen und fremde Anmeldungen ablehnen',
  fahrt: 'Einen Fahrplan lesen und pünktlich sein',
  posten: 'Mit der Karte den Weg finden',
  rad: 'Ein Fahrrad reparieren',
  brems: 'Den Bremsweg einschätzen',
  packen: 'Schwer und leicht richtig einpacken',
  flug: 'Am Flughafen zurechtkommen',
  fuehrer: 'Verkehrsregeln in Theorie und Praxis',
  morgen: 'Den Morgen vom Bus aus rückwärts planen',
  radweg: 'Sicher durch den Verkehr radeln',
  ruhe: 'Den Puls mit dem Atem senken',
  fokus: 'Trotz Ablenkung dranbleiben',
  wunde: 'Kleine Verletzungen versorgen',
  schlaf: 'Den Abend so planen, dass Schlaf kommt',
  sauber: 'Hände, Zähne und Haut gründlich pflegen',
  palast: 'Sich eine lange Liste merken',
  feed: 'Das Scrollen selbst beenden',
  herz: 'Herzdruckmassage im richtigen Takt',
  seitenlage: 'Jemanden in die Seitenlage bringen',
  notruf: 'Einen Notruf richtig absetzen',
  feuer: 'Bei Feuer das Richtige zuerst tun',
  falle: 'Betrug am Handy und im Netz erkennen',
};
export const geuebt = (merke) => GEBIETE.map((g) => ({ sy: g.sy, name: g.name, von: g.spiele.length, da: g.spiele.filter((id) => geschafft(merke, id) >= LEBEN[id]).map((id) => UEBT[id]), offen: g.spiele.filter((id) => { const n = geschafft(merke, id); return n > 0 && n < LEBEN[id]; }).map((id) => UEBT[id]) }));
