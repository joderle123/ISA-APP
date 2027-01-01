// „Noch gut?“: Was gehört wohin in den Kühlschrank, was bedeuten die zwei Daten auf der Packung, was muss zuerst weg? Ohne Grafik, damit es prüfbar ist.
// Quellen: securite-alimentaire.public.lu (f-244: à consommer jusqu'au / de préférence avant), verbraucherzentrale-niedersachsen.de (Fleisch und Fisch unten, etwa 2 °C; Gemüsefach 8–12 °C), vzhh.de (erst prüfen, dann wegwerfen; Schimmel auf Brot: ganz weg)
export const ORTE = { oben: 'Oben', mitte: 'Mitte', unten: 'Unten', fach: 'Gemüsefach', tuer: 'In der Tür', raus: 'Draußen' };
export const ESSEN = {
  hack: { t: 'Hackfleisch', s: '🥩', o: ['unten'] }, fisch: { t: 'Fisch', s: '🐟', o: ['unten'] }, huhn: { t: 'Hähnchen', s: '🍗', o: ['unten'] },
  salat: { t: 'Salat', s: '🥬', o: ['fach'] }, moehren: { t: 'Karotten', s: '🥕', o: ['fach'] },
  joghurt: { t: 'Joghurt', s: '🥣', o: ['mitte', 'oben'] }, kaese: { t: 'Käse', s: '🧀', o: ['oben', 'mitte'] }, reste: { t: 'Gekochte Nudeln', s: '🍝', o: ['oben', 'mitte'] }, milch: { t: 'Milch', s: '🥛', o: ['tuer', 'mitte'] },
  ketchup: { t: 'Ketchup', s: '🍅', o: ['tuer'] }, saft: { t: 'Offener Saft', s: '🧃', o: ['tuer'] }, butter: { t: 'Butter', s: '🧈', o: ['tuer', 'oben'] }, eier: { t: 'Eier', s: '🥚', o: ['tuer', 'mitte', 'oben'] }, marmelade: { t: 'Marmelade', s: '🍓', o: ['tuer', 'oben'] },
  brot: { t: 'Brot', s: '🍞', o: ['raus'] }, bananen: { t: 'Bananen', s: '🍌', o: ['raus'] }, kartoffeln: { t: 'Kartoffeln', s: '🥔', o: ['raus'] },
};
export const WARUM = { unten: 'Unten ist es am kältesten, etwa 2 °C. Rohes Fleisch und Fisch verderben am schnellsten.', fach: 'Im Gemüsefach ist es wärmer und feuchter. So bleibt Gemüse knackig.', tuer: 'In der Tür ist es am wärmsten. Dort steht, was lange hält oder bald getrunken wird.', oben: 'Oben und in der Mitte: fertiges Essen und Milchprodukte.', raus: 'Nicht in den Kühlschrank: Kälte schadet hier mehr, als sie nützt.' };
const misch = (l, z) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function einkauf(z = Math.random) { const n = (l, k) => misch(l, z).slice(0, k); return misch([...n(['hack', 'fisch', 'huhn'], 1), ...n(['salat', 'moehren'], 1), ...n(['brot', 'bananen', 'kartoffeln'], 2), ...n(['joghurt', 'kaese', 'reste', 'eier'], 2), ...n(['ketchup', 'saft', 'milch', 'butter', 'marmelade'], 2)], z); }
export const sterne = (gut, von) => (gut === von ? 3 : gut >= von - 2 ? 2 : gut >= von / 2 ? 1 : 0);
// Prüfen: d = Tage bis zum Datum (negativ = vorbei), bis = Verbrauchsdatum (sonst Mindesthaltbarkeit); schau/riech = was man merkt; weg = gehört in den Müll
const F = [
  { id: 'hack', bis: 1, d: -1, schau: 'Sieht normal aus.', riech: 'Riecht normal.', weg: 1, w: 'Verbrauchsdatum vorbei: immer weg. Gefährliche Keime sieht und riecht man nicht.' },
  { id: 'fisch', bis: 1, d: -2, schau: 'Sieht normal aus.', riech: 'Riecht nur leicht nach Fisch.', weg: 1, w: 'Verbrauchsdatum vorbei: immer weg, auch wenn er gut aussieht.' },
  { id: 'huhn', bis: 1, d: 0, schau: 'Sieht normal aus.', riech: 'Riecht normal.', weg: 0, w: 'Der letzte Tag zählt noch mit. Heute gut durchbraten.' },
  { id: 'hack', bis: 1, d: 1, schau: 'Sieht normal aus.', riech: 'Riecht normal.', weg: 0, w: 'Bis morgen ist es sicher. Dann aber essen.' },
  { id: 'joghurt', bis: 0, d: -5, schau: 'Deckel flach, kein Schimmel.', riech: 'Riecht normal.', weg: 0, w: 'Mindesthaltbarkeit vorbei heißt nicht verdorben. Ansehen, riechen, probieren.' },
  { id: 'joghurt', bis: 0, d: 6, schau: 'Grüner Flaum am Rand.', riech: 'Riecht muffig.', bild: 'schimmel', weg: 1, w: 'Schimmel: der ganze Becher kommt weg, auch wenn das Datum noch stimmt.' },
  { id: 'kaese', bis: 0, d: -4, schau: 'Kein Schimmel, normale Farbe.', riech: 'Riecht normal.', weg: 0, w: 'Geprüft und in Ordnung. Käse hält oft länger als das Datum.' },
  { id: 'milch', bis: 0, d: 3, schau: 'Kleine Flocken.', riech: 'Riecht sauer.', bild: 'sauer', weg: 1, w: 'Offene Milch hält nur ein paar Tage, egal welches Datum draufsteht.' },
  { id: 'milch', bis: 0, d: -2, schau: 'Gleichmäßig weiß.', riech: 'Riecht normal.', weg: 0, w: 'Ungeöffnet und geprüft: Das Datum ist nur eine Garantie für die Qualität.' },
  { id: 'brot', bis: 0, d: 2, schau: 'Ein kleiner grüner Fleck.', riech: 'Riecht muffig.', bild: 'schimmel', weg: 1, w: 'Schimmel auf Brot: ganz weg. Er zieht sich unsichtbar durch das ganze Brot.' },
  { id: 'brot', bis: 0, d: -1, schau: 'Etwas trocken, kein Schimmel.', riech: 'Riecht normal.', weg: 0, w: 'Nur trocken. Getoastet schmeckt es wieder.' },
  { id: 'ketchup', bis: 0, d: -20, schau: 'Farbe normal.', riech: 'Riecht normal.', weg: 0, w: 'Viel Zucker und Essig: Ketchup hält oft lange über das Datum hinaus.' },
  { id: 'marmelade', bis: 0, d: 90, schau: 'Weißer Flaum oben drauf.', riech: 'Riecht muffig.', bild: 'schimmel', weg: 1, w: 'Abschöpfen reicht nicht. Bei Schimmel kommt das ganze Glas weg.' },
  { id: 'butter', bis: 0, d: -7, schau: 'Gleichmäßig gelb.', riech: 'Riecht normal.', weg: 0, w: 'Geprüft und in Ordnung. Eine Woche über dem Datum ist bei Butter kein Problem.' },
];
export const FAELLE = F;
export function pruefung(z = Math.random) { const teil = (f, n) => misch(F.filter(f), z).slice(0, n), l = [...teil((x) => x.bis && x.weg, 1), ...teil((x) => x.bis && !x.weg, 1), ...teil((x) => !x.bis && !x.weg, 2), ...teil((x) => !x.bis && x.weg, 2)]; return misch(l, z); }
// geprüft sein muss nur, was man über das Mindesthaltbarkeitsdatum hinaus behält
export const urteil = (f, weg, geprueft) => (!!f.weg !== weg ? 'falsch' : !weg && !f.bis && f.d < 0 && !geprueft ? 'glueck' : 'gut');
// Kochen: Gericht → Zutaten. Zuerst kommt dran, was nach dem VERBRAUCHSdatum (oder als Rest) am kürzesten hält.
export const GERICHTE = { bolo: ['🍝', 'Nudeln mit Hackfleischsoße', ['hack', 'moehren']], fischk: ['🐟', 'Fisch mit Kartoffeln', ['fisch', 'kartoffeln']], huhns: ['🍗', 'Hähnchen mit Salat', ['huhn', 'salat']], omelett: ['🍳', 'Omelett mit Käse', ['eier', 'kaese']], pfann: ['🥞', 'Pfannkuchen', ['milch', 'eier']], nudel: ['🍲', 'Gebratene Nudeln', ['reste', 'moehren']], frueh: ['🥣', 'Joghurt mit Bananen', ['joghurt', 'bananen']] };
export const KUECHE = [
  { da: [['hack', 1, 0], ['joghurt', 0, -1], ['eier', 0, 9], ['kaese', 0, 12], ['moehren', 0, null]], g: ['frueh', 'bolo', 'omelett'], r: 'bolo', w: 'Das Hackfleisch muss heute weg. Der Joghurt ist nur über die Mindesthaltbarkeit und hält noch.' },
  { da: [['reste', 2, 2], ['huhn', 1, 2], ['milch', 0, 5], ['eier', 0, 8], ['moehren', 0, null]], g: ['huhns', 'pfann', 'nudel'], r: 'nudel', w: 'Gekochtes hält im Kühlschrank nur etwa zwei bis drei Tage. Das Hähnchen hat noch zwei Tage.' },
  { da: [['fisch', 1, 1], ['hack', 1, 3], ['kaese', 0, -2], ['eier', 0, 4], ['kartoffeln', 0, null]], g: ['omelett', 'bolo', 'fischk'], r: 'fischk', w: 'Der Fisch hat das kürzeste Verbrauchsdatum. Der Käse ist noch gut, wenn er normal aussieht und riecht.' },
  { da: [['milch', 3, 3], ['eier', 0, 3], ['huhn', 1, 4], ['joghurt', 0, 10], ['salat', 0, null]], g: ['pfann', 'huhns', 'frueh'], r: 'pfann', w: 'Offene Milch hält nur ein paar Tage, und die Eier passen auch. Das Hähnchen hat noch Zeit.' },
];
