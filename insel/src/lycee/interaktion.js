// Annexe Junglinster – mit Dingen etwas machen (Auftrag 17.11.: „sich setzen … wirklich mit den Dingen interagieren“).
// In der Nähe eines Gegenstands erscheint der Knopf (E / Finger): hinsetzen (jeder Stuhl, jede Bank, Rundbank,
// Sitzstufen, Tribüne), am eigenen Platz oder im Lesesaal ein Arbeitsblatt bearbeiten, Spind, Snackautomat, Brunnen,
// Klavier, Keyboard, Schlagzeug, Bücher, Pinnwand, Gießkanne, Freiwürfe. Kleine Folgen, keine Bewertung.

const BUECHER = [
  ['„Klasse ohne Lehrer“', 'Ein Tag ohne Lehrer. Ab Seite 9 Chaos.'],
  ['„Der Neue“', 'Ein Junge kommt in eine neue Klasse. Alle schauen.'],
  ['„Zwei Wochen Sommer“', 'Zwei Freunde, ein Zelt, kein Plan.'],
  ['Atlas Luxemburg', 'Auf Seite 12 hat jemand Junglinster eingekreist.'],
  ['„Tom findet alles“', 'Tom denkt anders. Und findet trotzdem alles raus.'],
  ['Kochbuch „Schnell und billig“', 'Eselsohr bei: Nudeln mit Tomatensoße.'],
  ['Comic-Band 7', 'Band 6 fehlt. Seit 2019.'],
  ['„Fußball-Regeln für Anfänger“', 'Abseits wird auf Seite 4 erklärt. Ganz ehrlich: dreimal lesen.'],
  ['Lexikon der Tiere', 'Ein Lesezeichen bei „Axolotl“. Die können Beine nachwachsen lassen.'],
  ['„Mut ist, wenn …“', 'Ein dünnes Heft. Jemand hat Sätze unterstrichen.'],
];
import { TERMINAL } from './moebelform.js';
import { KICKER_TISCH } from './kicker3d.js';
import { DARTS } from './darts.js';
import { BILLARD_TISCH } from './billard.js';
import { ARCADE, TANZ } from './pausenraum.js';
import { PINNWAND, KRITZELEIEN, FUNDKISTE } from './welttexte.js';
import { leseEcke, HEFTE } from './lesestoff.js';
const SNACKS = ['Schokoriegel', 'Chips (Paprika)', 'Gummibärchen', 'Kekse', 'Wasser'];
const SPIEGEL = [
  'Im Spiegel: du. Ein bisschen müde. Aber da.',
  'Am Rand klebt ein Zettel: „Du bist mehr als dein Aussehen.“',
  'Du schneidest eine Grimasse. Der Spiegel auch. Unentschieden.',
  'Jemand hat mit Kreide geschrieben: „Schau genau hin. Du bist interessant.“',
];
const DRUCKER = [
  'Brrr … zzz. Ein Ohr ist fertig. Noch 2 Stunden 14 Minuten.',
  'Jetzt hat er zwei Ohren und eine Nase. Sieht aus wie ein Hund. Vielleicht.',
  'Vier Beine! Der Drucker summt zufrieden.',
  'Fertig: ein kleiner Bonbon aus Plastik. Daneben ein Zettel: „Für die SePAS. Anfassen erlaubt. – Tiago“',
];
const ROBOTER = [
  'Piep. Der Roboter fährt zehn Zentimeter nach vorn. Dann: „HALLO MENSCH.“',
  'Piep piep. Er dreht sich einmal im Kreis. Dann bleibt er stehen. Akku leer.',
  '„ICH BIN EIN ROBOTER. ICH HABE KEINE HAUSAUFGABEN.“ Neidisch.',
  'Er blinkt rot, dann grün. Tiago hat „Ampel“ programmiert.',
];

export const KABEL = [['cdi', 14, -62.4], ['kantine', 18.6, -8.2], ['gang', -15.5, -15.8], ['innenhof', -17.2, -44.9], ['skate', -36.4, 6.4]];
export function createInteraktionen({ berufSpiel = null, schwer = () => {}, besorgung = null, bodenweg = null, fangen = null, posten = null, beatStudio = null, bruecke = null, roboLabor = null, musterStudio = null, beet = null, globusSpiel = null, luxSpiel = null, packenSpiel = null, auftrittSpiel = null, fahrSpiel = null, wohnungSpiel = null, gespraechSpiel = null, feuerSpiel = null, automatSpiel = null, seiteSpiel = null, flugSpiel = null, umzugSpiel = null, hemdSpiel = null, serviceSpiel = null, hundtreffSpiel = null, regalSpiel = null, vortragSpiel = null, knackSpiel = null, briefSpiel = null, tischrundeSpiel = null, radwegSpiel = null, knipsSpiel = null, marktSpiel = null, kochSpiel = null, rohrSpiel = null, kanuSpiel = null, feedSpiel = null, malerSpiel = null, palastSpiel = null, ohrSpiel = null, morgenSpiel = null, gesichtSpiel = null, sauberSpiel = null, schlafSpiel = null, wundeSpiel = null, fokusSpiel = null, babySpiel = null, ruheSpiel = null, kuehlSpiel = null, zeigsSpiel = null, tresorSpiel = null, augenSpiel = null, bauSpiel = null, bandSpiel = null, notrufSpiel = null, ladenSpiel = null, radSpiel = null, waescheSpiel = null, bremsSpiel = null, zimmerSpiel = null, stromSpiel = null, monatSpiel = null, fallenSpiel = null, kassenSpiel = null, kuechenSpiel = null, fahrtSpiel = null, herzSpiel = null, ansageSpiel = null, hofbau = null, hofTafel = null, welt, steuerung, ui, zustand, sichern, ton, blattWahl, freiwurf, skate, volley = null, volleyAktiv = () => false, ballrunde = null, elfmeter = null, elfmeterAktiv = () => false, tt3d = null, kicker = null, billard = null, arcade = null, tanzen = null, schneemann = null, eisbahn = null, winter = () => false, farbeOben = () => null, spindAuf = null, partner = () => null, bekannte = () => [], onKabel = null, lernen = null, brett = null, streetball = null, fussball5 = null, darts = null, basket5 = null }) {
  const tt = welt.orte.tischtennis;
  const liste = [];
  // Gegner wählen (Kicker, Billard): eine Mitspielerin / ein Mitspieler (mitspieler.js). Wer drei verschiedene schlägt, wird Champion.
  // zuZweit: letzte Wahl = zwei Menschen an einem Gerät (z. B. iPad zwischen sich legen)
  // Revanche (10.12.2026): nach Kicker, Tischtennis, Billard, Darts sofort nochmal gegen dieselbe Person – ohne neue Auswahl
  let revancheGegner = null, letzterGegner = null, letztesErgebnis = null;
  const merkErgebnis = (fn) => (fn ? async (...a) => { const r = await fn(...a); letztesErgebnis = r; return r; } : fn);
  tt3d = merkErgebnis(tt3d); kicker = merkErgebnis(kicker); billard = merkErgebnis(billard); darts = merkErgebnis(darts);
  async function gegnerWaehlen(spiel, { zuZweit = false } = {}) {
    if (revancheGegner) { const g = revancheGegner; revancheGegner = null; letzterGegner = g; return g; }
    const g = await gegnerWaehlenNeu(spiel, { zuZweit }); letzterGegner = g; return g;
  }
  // 🔥 Rivale des Tages: jeden Tag fordert eine bekannte (erfundene) Person in einem Spiel heraus – Sieg gibt Jubel, keine Jetons
  const RIVAL_SPIELE = [['tischtennis', 'Tischtennis', '🏓', 'Hof'], ['kicker', 'Tischkicker', '⚽', 'Pausenraum'], ['darts', 'Darts', '🎯', 'Pausenraum'], ['billard', 'Billard', '🎱', 'Pausenraum']];
  const rivalTag = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function rivaleHeute() {
    const l = bekannte(); if (!l.length) return null;
    const d = new Date(), n = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(), p = l[(n * 7) % l.length], sp = RIVAL_SPIELE[(n * 3) % RIVAL_SPIELE.length];
    return { id: p.id, name: p.name, tu: sp[0], spiel: sp[1], sy: sp[2], ort: sp[3], geschafft: (S().merke || {}).rivaleTag === rivalTag() };
  }
  let aktuellesTu = null;
  async function gegnerWaehlenNeu(spiel, { zuZweit = false } = {}) {
    const liste = bekannte();
    if (!liste.length && !zuZweit) return null;
    let riv = null; try { riv = rivaleHeute(); } catch (e) { riv = null; }
    const namen = liste.map((p) => (riv && !riv.geschafft && riv.tu === aktuellesTu && p.id === riv.id ? '🔥 ' + p.name + ' · fordert dich heraus' : p.name)); if (zuZweit) namen.push('👥 Zu zweit an diesem Gerät');
    const i = await ui.waehle(namen, spiel + ': Gegen wen spielst du?', { fest: true });
    ui.dialogZu();
    if (zuZweit && i === liste.length) return { id: null, name: 'Rot', zuZweit: true };
    return liste[i] || null;
  }
  function besiegt(s, schluessel, wer, preis) {
    const l = s.merke[schluessel] = s.merke[schluessel] || [];
    if (l.includes(wer)) return;
    l.push(wer);
    if (l.length === 3) ui.toast('<b>🏆 ' + preis + '</b><span>Drei verschiedene Leute geschlagen. Neues Teil in der Garderobe!</span>', 'ly-t-ent');
  }
  const dazu = (x, z, r, text, tu, extra = {}) => liste.push({ x, z, r, text, tu, ...extra });
  // Sitzen: alle Stühle und Bänke
  for (const s of welt.sitze || []) dazu(s.x, s.z, s.bank ? 0.85 : 0.75, 'Hinsetzen', 'sitzen', { yaw: s.rot });
  // Arbeiten: eigener Platz in Saal 1.04, Lesesaal, CDI
  const platz = welt.orte.meinPlatz;
  if (platz) dazu(platz.x, platz.z, 1.0, 'Arbeitsblatt bearbeiten', 'arbeiten', { prio: 2, sitz: { x: platz.x, z: platz.z, yaw: -Math.PI / 2 } });
  for (const [x, z] of [[9, -64.5], [19, -64.5], [9, -59.5], [19, -59.5]]) dazu(x, z - 1.15, 0.9, 'Hier lernen', 'arbeiten', { prio: 2, sitz: { x, z: z - 1.15, yaw: 0 } });
  // Dinge
  dazu(-7.4, -3.1, 1.3, 'Snack ziehen (50 Cent)', 'automat', { prio: 1 });
  dazu(-8, 18, 2.5, 'Hand ins Wasser', 'brunnen', { prio: 1 });
  dazu(-25.3, -17.2, 1.0, 'Deinen Spind öffnen', 'spind', { prio: 1 });
  dazu(-7.3, -65.6, 1.6, 'Klavier spielen', 'klavier', { prio: 1 });
  dazu(49.3, -60.0, 1.3, '🎹 Beat bauen', 'keyboard', { prio: 1 });
  if (bruecke) dazu(-47.4, -13.2, 2.2, '🌉 Brücke bauen', 'bruecke', { prio: 1 });
  dazu(58, -58.8, 1.4, 'Schlagzeug spielen', 'schlagzeug', { prio: 1 });
  for (let x = 4; x < 28; x += 4) dazu(x, -71.0, 1.2, 'Lese-Ecke: Comics und Geschichten', 'buch', { prio: 1 });
  for (let z = -70; z < -58; z += 4) dazu(29.0, z, 1.2, 'Lese-Ecke: Comics und Geschichten', 'buch', { prio: 1 });
  dazu(-6.8, -9, 1.6, '📌 Brett: Auftrag der Lehrperson · Mein Jahr', 'pinnwand', { prio: 2 });
  // Lernorte: Prüfungs-Training an der Tafel (Saal 1.04 und 1.06), Kompass vor der Aula-Bühne, Lehrerzimmer
  if (lernen) {
    for (const x of [-28.9, 9.1]) dazu(x, -25.4, 1.3, '📚 Prüfungs-Training', 'lernen', { prio: 2, art: 'training' });
    dazu(TERMINAL.x + Math.sin(TERMINAL.rot) * 0.7, TERMINAL.z + Math.cos(TERMINAL.rot) * 0.7, 1.6, '🎯 Kompass-Training: 16 kurze Spiele', 'training', { prio: 2 });
    dazu(-15, -65.6, 2.2, '🧭 Kompass: Kapitel vertiefen', 'lernen', { prio: 2, art: 'kompass' });
    dazu(3.0, -22.9, 1.3, '💻 Lehrer-Ansicht: Ergebnisse auf diesem Gerät', 'lernen', { prio: 2, art: 'lehrer' });   // Laptop im Lehrerzimmer
  }
  // Pausenraum in der Kantine (pausenraum.js): Kicker, Billard, Spielautomat, Tanzfläche, Musik
  dazu(KICKER_TISCH.x, KICKER_TISCH.z - 0.95, 1.2, 'Tischkicker spielen', 'kicker', { prio: 1 });
  dazu(KICKER_TISCH.x, KICKER_TISCH.z + 0.95, 1.2, 'Tischkicker spielen', 'kicker', { prio: 1 });
  if (arcade) dazu(ARCADE.x, ARCADE.z + 0.85, 1.0, 'Spielautomat: Kevin rennt', 'arcade', { prio: 1 });
  if (billard) { dazu(BILLARD_TISCH.x - 1.5, BILLARD_TISCH.z, 1.2, 'Billard spielen', 'billard', { prio: 1 }); dazu(BILLARD_TISCH.x + 1.5, BILLARD_TISCH.z, 1.2, 'Billard spielen', 'billard', { prio: 1 }); }
  dazu(8.9, -7.6, 1.1, 'Musik wechseln', 'jukebox', { prio: 1 });
  if (tanzen) dazu(TANZ.x, TANZ.z, 1.5, 'Tanzfläche: im Takt tanzen', 'tanzen', { prio: 1 });
  if (eisbahn) {
    dazu(-10, -40.6, 1.9, '⛸️ Eis-Slalom starten', 'eisSlalom', { prio: 1, yaw: Math.PI, wenn: () => eisbahn.an() && !eisbahn.aktiv() });
    dazu(-10, -45.4, 7, '⛸️ Pirouette', 'pirouette', { prio: -1, wenn: () => eisbahn.aufEis() && !eisbahn.aktiv() });
  }
  if (bodenweg) dazu(bodenweg.x, bodenweg.z, 2, '🕳️ Boden weg! Quiz über dem Hof', 'bodenweg', { prio: 2 });
  if (posten) dazu(posten.x, posten.z, 1.6, '🧭 Postenlauf', 'posten', { prio: 1 });
  if (fangen) dazu(fangen.x, fangen.z, 1.7, '🏃 Kettenfangen spielen', 'fangen', { prio: 1 });
  if (hofbau) for (const o of hofbau.orte) dazu(o.x, o.z, o.r, o.text, o.tu, { prio: 2, wenn: o.wenn });   // Unser Hof (hofbau.js)
  // Winter: Schneemann auf dem Schulhof (schneemann.js) – starten am Stock, beim Bauen dort absetzen
  if (schneemann) {
    dazu(12.4, 20.6, 1.9, 'Schneemann bauen', 'schneemann', { prio: 1, wenn: () => winter() && !schneemann.fertig && !schneemann.aktiv() });
    dazu(12.4, 20.6, 2.2, 'Kugel absetzen', 'schneeSetzen', { prio: 2, wenn: () => schneemann.aktiv() });
  }
  dazu(-19.3, -11.7, 0.8, 'Ein Bonbon nehmen', 'bonbon', { prio: 1 });   // Sekretariat: Glas auf der Theke
  dazu(45, -1.8, 1.3, 'In die Fundkiste schauen', 'fundkiste', { prio: 1 });
  dazu(-26.35, -27.2, 0.8, 'Kritzelei auf dem Tisch', 'kritzelei', { prio: 0, wo: 'tisch' });
  dazu(19.4, -44.6, 1.2, 'Pflanzen gießen', 'giessen', { prio: 1 });
  dazu(29, 12.5, 2.2, 'Freiwürfe werfen', 'korb', { prio: 1 });
  if (streetball) dazu(29, 18.2, 1.8, '🏀 Streetball 3 gegen 3', 'streetball', { prio: 2 });
  if (fussball5) dazu(-70.5, -8, 2.4, '⚽ Straßenfußball im Käfig (5 gegen 5)', 'fussball5', { prio: 2 });
  if (darts) dazu(DARTS.x - 0.3, DARTS.linieZ + 0.35, 0.95, '🎯 Darts: 301', 'darts', { prio: 2 });
  dazu(29, 25.5, 2.2, 'Freiwürfe werfen', 'korb', { prio: 1 });
  for (const x of [47.4, 52.6, 57.8]) dazu(x, -43.85, 0.9, '🤖 Roboter programmieren', 'computer', { prio: 1 });
  if (ansageSpiel) dazu(-12.7, -10.9, 1.4, '🧱 Bau nach Ansage (zwei Geräte)', 'ansage', { prio: 1 });
  if (ruheSpiel) dazu(-23.3, -16.9, 1.1, '🖐️ Ruhige Hand', 'ruhe', { prio: 2 });
  if (babySpiel) dazu(-11.2, -7.7, 1.2, '👶 Babysitten', 'baby', { prio: 2 });
  if (fokusSpiel) dazu(-9.5, -24.1, 1.2, '📌 Dranbleiben', 'fokus', { prio: 2 });
  if (wundeSpiel) dazu(36.4, -7.5, 1.2, '🩹 Kleine Verletzung', 'wunde', { prio: 2 });
  if (schlafSpiel) dazu(-3.8, -22.1, 1.2, '🌙 Abend bis Morgen', 'schlaf', { prio: 2 });
  if (sauberSpiel) dazu(24.2, -21.3, 1.3, '🫧 Frisch', 'sauber', { prio: 2 });
  if (gesichtSpiel) dazu(-2.2, -63.6, 1.2, '😮 Mienenspiel', 'gesicht', { prio: 2 });
  if (morgenSpiel) dazu(4.6, -3.4, 1.2, '⏰ Bus um 7:32', 'morgen', { prio: 2 });
  if (ohrSpiel) dazu(18.2, -6.2, 1.1, '👂 Zuhören', 'ohr', { prio: 2 });
  if (palastSpiel) dazu(-2.5, -6.4, 1.1, '🧠 Gedächtnisweg', 'palast', { prio: 2 });
  if (malerSpiel) dazu(26.6, -15.3, 1.1, '🖌️ Wand streichen', 'maler', { prio: 2 });
  if (feedSpiel) dazu(-14.0, -4.7, 1.0, '📱 Feed-Maschine', 'feed', { prio: 2 });
  if (kanuSpiel) dazu(-14.5, 35.7, 1.6, '🛶 Kanu auf der Sauer', 'kanu', { prio: 2 });
  if (berufSpiel) dazu(5.2, -8.9, 1.2, '🧰 Ein Tag im Beruf', 'beruf', { prio: 2 });
  if (rohrSpiel) dazu(21.6, -27.3, 1.2, '🚰 Wasser!', 'rohr', { prio: 2 });
  if (kochSpiel) dazu(23.6, -5.5, 1.2, '🍳 Am Herd', 'koch', { prio: 2 });
  if (marktSpiel) dazu(17.7, -4.1, 1.1, '🛒 Im Supermarkt', 'markt', { prio: 2 });
  if (knipsSpiel) dazu(50.7, -46.9, 1.2, '📸 Gutes Bild', 'knips', { prio: 2 });
  if (radwegSpiel) dazu(-38.0, 22.6, 1.5, '🚲 Mit dem Rad', 'radweg', { prio: 2 });
  if (tischrundeSpiel) dazu(-9.5, -20.6, 1.1, '💬 Am runden Tisch', 'tischrunde', { prio: 2 });
  if (briefSpiel) dazu(-17.2, -12.3, 1.1, '📬 Post!', 'brief', { prio: 2 });
  if (knackSpiel) dazu(45.8, -40.0, 1.2, '🔐 Geknackt!', 'knack', { prio: 2 });
  if (vortragSpiel) dazu(-27.9, -27.5, 1.5, '🎤 Vor der Klasse', 'vortrag', { prio: 2 });
  if (regalSpiel) dazu(-50.2, -10.6, 1.4, '🛠️ Regal an die Wand', 'regal', { prio: 2 });
  if (hundtreffSpiel) dazu(-5.2, 14.6, 1.4, '🐕 Fremder Hund', 'hundtreff', { prio: 2 });
  if (serviceSpiel) dazu(24.3, -12.4, 1.0, '🍹 Probetag im Service', 'service', { prio: 2 });
  if (hemdSpiel) dazu(35.9, -19.9, 1.4, '👔 Ausgehfertig', 'hemd', { prio: 2 });
  if (umzugSpiel) dazu(-16.0, 54.4, 1.4, '📦 Umzug', 'umzug', { prio: 2 });
  if (flugSpiel) dazu(-16.4, 43.2, 1.4, '✈️ Flughafen', 'flug', { prio: 1 });
  if (seiteSpiel) dazu(39.4, -9.3, 1.4, '⛑️ Seitenlage', 'seitenlage', { prio: 1 });
  if (herzSpiel) dazu(36.4, -9.3, 1.4, '❤️ Herzdruck', 'herz', { prio: 1 });
  if (fahrtSpiel) dazu(-27.2, 42.5, 1.4, '🚌 Abfahrt!', 'fahrt', { prio: 1 });
  if (kuechenSpiel) dazu(24.3, -10.6, 1.2, '🥞 Nach Rezept', 'kueche', { prio: 1 });
  if (kassenSpiel) dazu(24.3, -6.6, 1.2, '💶 An der Kasse', 'kasse', { prio: 1 });
  if (fallenSpiel) dazu(62.4, -41.4, 1.2, '🕵️ Echt oder Falle?', 'falle', { prio: 2 });
  if (monatSpiel) dazu(-19.7, -7.2, 1.3, '🐷 Mein Monat', 'monat', { prio: 2 });
  if (stromSpiel) dazu(-56.4, -10.5, 1.4, '⚡ Unter Strom', 'strom', { prio: 2 });
  if (zimmerSpiel) dazu(46.3, -48.6, 1.3, '📐 Zimmerplan', 'zimmer', { prio: 2 });
  if (bremsSpiel) dazu(14.5, 42.3, 1.4, '🚗 Bremspunkt', 'brems', { prio: 1 });
  if (waescheSpiel) dazu(35.6, -22.1, 1.4, '🧺 Waschtag', 'waesche', { prio: 2 });
  if (radSpiel) dazu(-48.4, -23.9, 1.5, '🚲 Radwerkstatt', 'rad', { prio: 2 });
  if (besorgung) { const o = besorgung.orte; dazu(o.laden.x, o.laden.z, 1.8, '🧾 Einkaufen', 'besorg', { prio: 4, wenn: () => besorgung.hier('laden') }); dazu(o.halt.x, o.halt.z, 1.8, '🚌 Zum Fahrplan', 'besorg', { prio: 4, wenn: () => besorgung.hier('halt') }); dazu(o.apo.x, o.apo.z, 1.8, '💊 In die Apotheke', 'besorg', { prio: 4, wenn: () => besorgung.hier('apo') }); dazu(o.weg.x, o.weg.z, 1.8, '🧭 Weiterhelfen', 'besorg', { prio: 4, wenn: () => besorgung.hier('weg') }); dazu(o.coif.x, o.coif.z, 1.8, '✂️ Zum Coiffeur', 'besorg', { prio: 4, wenn: () => besorgung.hier('coif') }); dazu(o.kantine.x, o.kantine.z, 1.5, '🧺 Hier abstellen', 'besorg', { prio: 4, wenn: () => besorgung.hier('kantine') }); dazu(o.hof.x, o.hof.z, 1.8, '📞 Anrufen', 'besorg', { prio: 4, wenn: () => besorgung.hier('hof') }); dazu(o.buero.x, o.buero.z, 1.5, '📝 Formular ausfüllen', 'besorg', { prio: 4, wenn: () => besorgung.hier('buero') }); }
  if (ladenSpiel) dazu(-0.5, 54.5, 1.5, '🥐 Boulangerie', 'laden', { prio: 1 });
  if (notrufSpiel) dazu(-6.9, -5.4, 1.3, '☎️ 112', 'notruf', { prio: 1 });
  if (bandSpiel) dazu(20.9, -12.7, 1.4, '♻️ Am Fließband', 'band', { prio: 1 });
  if (bauSpiel) dazu(-43, -9.9, 1.4, '🔧 Aufbauen', 'bau', { prio: 2 });
  if (augenSpiel) dazu(10, -28.2, 1.3, '📏 Augenmaß', 'augen', { prio: 2 });
  if (tresorSpiel) dazu(-3.15, -19.9, 1.3, '🔐 Tresor knacken', 'tresor', { prio: 2 });
  if (zeigsSpiel) dazu(20.35, -9.0, 1.2, '🎭 Zeig’s mir! (Teamspiel)', 'zeigs', { prio: 2 });
  if (kuehlSpiel) dazu(24.3, -8.6, 1.0, '🧊 Kühlschrank', 'kuehl', { prio: 1 });
  if (auftrittSpiel) dazu(0, 12.5, 1.4, '🧍 Wie du wirkst', 'auftritt', { prio: 2 });
  if (automatSpiel) dazu(-9.6, 55.2, 1.4, '🏧 Geldautomat', 'bancomat', { prio: 2 });
  if (feuerSpiel) dazu(26.6, -17.0, 1.3, '🔥 Feuer!', 'feuer', { prio: 2 });
  if (gespraechSpiel) dazu(-14.4, -7.4, 1.3, '💼 Das Gespräch', 'gespraech', { prio: 2 });
  if (wohnungSpiel) dazu(-19.6, 54.5, 1.6, '🔑 Wohnung übernehmen', 'wohnung', { prio: 2 });
  if (fahrSpiel) dazu(28, 54.3, 1.6, '🚘 Fahrschule', 'fuehrer', { prio: 2 });
  if (packenSpiel) dazu(34.9, 54.3, 1.5, '🚗 Kofferraum packen', 'packen', { prio: 1 });
  if (luxSpiel) dazu(14, -57.9, 1.6, '🗺️ Kennst du Luxemburg?', 'lux', { prio: 1 });
  if (globusSpiel) dazu(4, -56, 1.6, '🌍 Wo ist das?', 'globus', { prio: 1 });
  if (musterStudio) dazu(50.4, -51.7, 1.7, '🎨 Muster zeichnen', 'muster', { prio: 1 });
  dazu(61.0, -53.0, 1.0, 'In den Spiegel schauen', 'spiegel', { prio: 1 });   // Kunstraum
  dazu(63.0, -43.7, 1.1, 'Dem 3D-Drucker zuschauen', 'drucker', { prio: 1 });   // Informatik
  dazu(61.5, -39.5, 0.9, 'Roboter einschalten', 'roboter', { prio: 1 });
  if (skate) dazu(-29.6, 5.2, 1.5, 'Skateboard fahren', 'skate', { prio: 1 });
  if (volley) dazu(43.6, -18, 1.4, 'Volleyball spielen', 'volley', { prio: 1 });
  if (basket5) dazu(38.8, -18, 1.8, '🏀 Basketball 5 gegen 5', 'basket5', { prio: 2 });   // Hall des sports, westlicher Korb   // Hall des sports, am Netz
  if (ballrunde) dazu(-8.6, 8.6, 2.6, '⚽ Mitmachen: Ball hochhalten', 'ballrunde', { prio: 2 });
  if (elfmeter) dazu(-86, -2.6, 1.4, 'Elfmeterschießen (5 Schüsse)', 'elfmeter', { prio: 1 });
  if (tt) dazu(tt.x - 1.3, tt.z, 1.2, 'Tischtennis spielen', 'tischtennis', { prio: 1 });
  // Easter Eggs: Herrn Mesenbergs verlorene Ladekabel (5 Stück), Kritzeleien im WC, die Ente im Brunnen
  for (const [id, x, z] of KABEL) dazu(x, z, 1.0, 'Ein Ladekabel? Aufheben', 'kabel', { prio: 2, kabel: id });
  dazu(25.2, -26.4, 1.1, 'Kritzeleien an der Wand', 'kritzelei', { prio: 0, wo: 'wc' });

  function naechste(p) {
    if (steuerung.sitzt) return null;
    let best = null, bd = Infinity;
    for (const i of liste) {
      if (i.tu === 'sitzen' && steuerung.tempo > 1.2) continue;
      if (i.wenn && !i.wenn()) continue;   // nur zu bestimmten Zeiten (z. B. Schneemann im Winter)
      if (i.tu === 'kabel' && ((zustand().merke || {}).kabel || []).includes(i.kabel)) continue;   // beim Laufen kein Flackern von „Hinsetzen“ an jedem Stuhl
      const d = Math.hypot(i.x - p.x, i.z - p.z);
      if (d > i.r) continue;
      const w = d - (i.prio || 0) * 0.4;   // Dinge mit Vorrang (Arbeitsblatt, Automat) vor dem Stuhl daneben
      if (w < bd) { bd = w; best = i; }
    }
    return best;
  }

  const S = () => zustand();
  const REVANCHE = ['darts', 'tischtennis', 'billard', 'kicker'];
  async function tu(i) {
    for (;;) {
      letzterGegner = null; letztesErgebnis = null;
      await tuEinmal(i);
      const g = letzterGegner, r = letztesErgebnis;
      try { rivaleGeschlagen(i.tu, g, r); } catch (e) { /* egal */ }
      if (!REVANCHE.includes(i.tu) || !g || !r || r.abbruch) return;
      if (i.tu === 'kicker' && !r.ich && !r.er) return;   // gleich wieder aufgehört
      if (i.tu === 'tischtennis' && Math.max(r.ich || 0, r.er || 0) < 11) return;   // mittendrin aufgehört
      if (i.tu === 'darts' && r.ich !== 0 && r.er !== 0) return;
      const w = await ui.waehle([g.zuZweit ? '🔁 Revanche zu zweit' : '🔁 Revanche gegen ' + g.name, 'Fertig'], 'Noch eine Runde?', { fest: true }); ui.dialogZu();
      if (w !== 0) return;
      revancheGegner = g;
    }
  }
  function rivaleGeschlagen(tu, g, r) {
    if (!g || !r || g.zuZweit || r.abbruch) return;
    const riv = rivaleHeute(); if (!riv || riv.geschafft || riv.tu !== tu || riv.id !== g.id) return;
    const sieg = tu === 'billard' ? r.gewonnen : tu === 'kicker' ? (r.ich || 0) > (r.er || 0) : r.sieg;
    if (!sieg) return;
    const M = S().merke; M.rivaleTag = rivalTag(); M.rivalenSiege = (M.rivalenSiege || 0) + 1; sichern();
    ton('melodie2'); if (ui.konfetti) ui.konfetti(80);
    ui.toast('<b>🔥 Herausforderung geschafft!</b><span>' + riv.sy + ' ' + riv.name + ' geschlagen · Rivalen-Siege: ' + M.rivalenSiege + '</span>', 'ly-t-ent');
  }
  // 🏆 Pausen-Turnier: ein Spiel gegen eine feste Person, ohne Revanche-Frage. true = gewonnen, false = verloren, null = nicht zu Ende
  const SIEG_IN = (tu, r) => {
    if (!r || r.abbruch || r.zuZweit) return null;
    if (tu === 'billard') return !!r.gewonnen;
    if (tu === 'kicker') return Math.max(r.ich || 0, r.er || 0) >= 5 ? (r.ich || 0) > (r.er || 0) : null;
    if (tu === 'darts') return r.ich === 0 ? true : r.er === 0 ? false : null;
    if (tu === 'tischtennis') return Math.max(r.ich || 0, r.er || 0) >= 11 ? !!r.sieg : null;
    return null;
  };
  async function spielGegen(i, g) {
    revancheGegner = g; letzterGegner = null; letztesErgebnis = null;
    try { await tuEinmal(i); } finally { revancheGegner = null; }
    return SIEG_IN(i.tu, letztesErgebnis);
  }
  // 🏅 Klassen-Turnier: zwei Menschen an diesem Gerät, kürzere Spiele. 'blau' | 'rot' | null (nicht zu Ende gespielt)
  async function spielZuZweit(i, namen) {
    const kurz = { tischtennis: { bis: 7 }, kicker: { bis: 3 }, darts: { ab: 101 }, billard: {} }[i.tu], fn = { tischtennis: tt3d, kicker, darts, billard }[i.tu]; if (!fn) return null;
    const r = await fn(Object.assign({ id: null, name: 'Rot', zuZweit: true, namen }, kurz)); if (!r || r.abbruch) return null;
    if (i.tu === 'billard') return r.blau ? 'blau' : 'rot';
    if (i.tu === 'darts') return r.ich === 0 ? 'blau' : r.er === 0 ? 'rot' : null;
    return Math.max(r.ich || 0, r.er || 0) >= kurz.bis && r.ich !== r.er ? (r.ich > r.er ? 'blau' : 'rot') : null;
  }
  async function tuEinmal(i) {
    const s = S(); s.merke = s.merke || {};
    aktuellesTu = i.tu;
    switch (i.tu) {
      case 'sitzen': steuerung.setzen(i.x, i.z, i.yaw); return;
      case 'lernen': if (lernen) await lernen(i.art); return;
      case 'streetball': if (streetball) await streetball(); return;
      case 'basket5': if (basket5) await basket5(); return;
      case 'fussball5': if (fussball5) await fussball5(); return;
      case 'darts': {   // Pausenraum: 301 gegen eine Mitspielerin / einen Mitspieler
        if (!darts) return;
        const pa = await gegnerWaehlen('Darts', { zuZweit: true }); if (!pa) return;
        const r = await darts(pa); if (!r) return;
        if (r.zuZweit) { if (r.ich === 0 || r.er === 0) { s.merke.dartsZuZweit = (s.merke.dartsZuZweit || 0) + 1; sichern(); ui.toast('<b>🎯 Darts zu zweit · ' + (r.blau ? 'Blau' : 'Rot') + ' gewinnt</b><span>Rest: Blau ' + r.ich + ' · Rot ' + r.er + '</span>', 'ly-t-ent'); } return; }
        s.merke.darts = (s.merke.darts || 0) + 1; if (r.sieg) { s.merke.dartsSiege = (s.merke.dartsSiege || 0) + 1; besiegt(s, 'dartsBesiegt', pa.id, 'Darts-Profi'); } sichern(); schwer('darts', r.sieg && r.st && r.st.schnitt >= 60);
        if (ui.spielbericht && r.st && (r.ich === 0 || r.er === 0)) {   // fertiges Spiel: Spielbericht mit Note
          const st = r.st, alt = s.merke.dartsSchnitt || 0; if (st.schnitt > alt) s.merke.dartsSchnitt = st.schnitt; sichern();
          const plus = (st.schnitt - 35) * 0.045 + st.triple * 0.12 + st.bull * 0.25 + (st.beste >= 100 ? 0.4 : 0), note = Math.round(Math.max(3.5, Math.min(10, 5.6 + plus + (r.sieg ? 0.6 : 0) + Math.max(-0.8, Math.min(0.8, (r.er - r.ich) / 150)))) * 10) / 10;
          await ui.spielbericht({ titel: 'Darts 301', sieg: r.sieg, links: 'Du', rechts: pa.name, a: r.ich, b: r.er, note, mvp: note >= 8,
            rekord: st.beste === 180 ? '🔥 180 – MAXIMUM!' : alt && st.schnitt > alt ? 'Neuer Bestschnitt: ' + st.schnitt : '',
            werte: [['Schnitt pro Runde', st.schnitt], ['Beste Runde', st.beste], ['Triples', st.triple], ['Bulls', st.bull]] });
          return;
        }
        ui.toast('<b>🎯 Darts' + (r.sieg ? ' – gewonnen!' : '') + '</b><span>Rest: du ' + r.ich + ' · ' + pa.name + ' ' + r.er + '</span>', r.sieg ? 'ly-t-ent' : ''); return; }
      case 'arbeiten': steuerung.setzen(i.sitz.x, i.sitz.z, i.sitz.yaw); await blattWahl(); return;
      case 'kabel': {
        const k = s.merke.kabel = (s.merke.kabel || []); if (!k.includes(i.kabel)) k.push(i.kabel); sichern(); ton('pling'); onKabel && onKabel(i.kabel);
        ui.toast('<b>🔌 Ladekabel ' + k.length + ' von ' + KABEL.length + '</b><span>' + (k.length >= KABEL.length ? 'Alle! Herr Mesenberg wird weinen. Vor Freude.' : 'Auf dem Kabel steht: „Eigentum M.“ Schon wieder.') + '</span>', 'ly-t-ent');
        return;
      }
      case 'automat': {
        s.merke.automat = (s.merke.automat || 0) + 1; sichern();
        if (s.merke.automat % 7 === 0) { ton('pling'); setTimeout(() => ton('pling'), 250); ui.toast('<b>🎰 Doppelt!</b><span>Zwei Snacks auf einmal. Der Automat mag dich heute.</span>', 'ly-t-ent'); return; }
        if ((s.merke.automat * 7) % 10 < 4) { ton('klack'); ui.toast('<b>Klack.</b><span>Die Münze ist weg. Der Automat brummt zufrieden.</span>'); }
        else { ton('pling'); ui.toast('<b>' + SNACKS[s.merke.automat % SNACKS.length] + '</b><span>Fällt. Gerettet.</span>'); }
        return;
      }
      case 'brunnen': {
        ton('platsch'); const n = s.merke.brunnen = (s.merke.brunnen || 0) + 1;
        if (n === 3 && !s.merke.ente) { s.merke.ente = true; sichern(); ui.toast('<b>🦆 Eine Gummiente!</b><span>Sie trägt eine Krawatte. Mit kleinen Enten drauf. Kommt dir bekannt vor.</span>', 'ly-t-ent'); return; }
        sichern(); ui.toast(n > 3 ? '<b>Die Ente nickt dir zu.</b><span>Sie schwimmt weiter ihre Runden. Würdevoll.</span>' : '<b>Kalt!</b><span>Kurz wach. Jemand hinter dir lacht – nicht über dich, über den Spritzer.</span>'); return;
      }
      case 'spind': if (!s.stundenplan && !(s.frei && s.frei.spind)) { ton('klack'); ui.toast('<b>Spind 117</b><span>Zahlenschloss. Den Code gibt’s im Sekretariat.</span>'); return; }
        if (spindAuf) { ton('klack'); await spindAuf(); return; }
        ui.toast('<b>Spind 117</b><span>Turnbeutel, Mathebuch, dein Stundenplan mit Kaffeefleck. Und eine sehr alte Banane.</span>'); return;
      case 'klavier': ton('melodie'); ui.toast('<b>Klavier</b><span>Drei Töne. Dann noch drei. Im Saal klingt alles größer.</span>'); return;
      case 'keyboard': if (beatStudio) { await beatStudio(); return; } ton('melodie2'); ui.toast('<b>Keyboard</b><span>Du findest den Knopf „Demo“. Jetzt spielt es Samba.</span>'); return;
      case 'bruecke': if (bruecke) await bruecke(); return;
      case 'schlagzeug': {
        if (!ui.bandprobe) { ton('trommel'); return; }
        const r = await ui.bandprobe(); const pz = Math.round(r.treffer / Math.max(1, r.gesamt) * 100);
        const alt = s.merke.bandRekord || 0; s.merke.bandRekord = Math.max(alt, pz); s.merke.bandMal = (s.merke.bandMal || 0) + 1; sichern();
        const satz = pz >= 90 ? 'Sehr sauber im Takt.' : pz >= 70 ? 'Fast im Takt. Noch zwei Proben.' : pz >= 40 ? 'Der Anfang ist gemacht.' : 'Hör zuerst nur zu, dann klopf mit.';
        ui.toast('<b>' + pz + ' % im Takt</b><span>' + satz + ' · ' + (pz > alt ? 'Neuer Rekord!' : 'Dein Rekord: ' + s.merke.bandRekord + ' %') + '</span>', 'ly-t-herz');
        return;
      }
      case 'buch': {
        s.merke.buecher = (s.merke.buecher || 0) + 1;
        const r = await leseEcke(ui, s.merke.gelesen || []); s.merke.gelesen = r.gelesen; sichern();
        if (r.neu) { const h = HEFTE.find((x) => x.id === r.neu); ui.toast('<b>Gelesen: ' + h.titel + '</b><span>' + r.gelesen.length + ' von ' + HEFTE.length + ' Heften in der Lese-Ecke.</span>'); }
        else if (!r.gelesen.length) { const b = BUECHER[(s.merke.buecher * 3) % BUECHER.length]; await ui.bild(b[0], b[1], 3.2); }
        return; }
      case 'pinnwand': {   // Brett in der Halle: Auftrag der Lehrperson, Mein Jahr, Lernorte
        if (brett) { await brett(); return; }
        const n = s.merke.pinnwand = ((s.merke.pinnwand || 0) + 1); sichern(); await ui.bild('Pinnwand', PINNWAND[(n - 1) % PINNWAND.length].join(' · '), 4.5); return; }
      case 'fundkiste': { const n = s.merke.fundkisteBlick = ((s.merke.fundkisteBlick || 0) + 1); sichern(); ui.toast('<b>Fundkiste</b><span>' + FUNDKISTE[(n - 1) % FUNDKISTE.length] + '</span>'); return; }
      case 'kritzelei': { const l = KRITZELEIEN[i.wo] || KRITZELEIEN.tisch; const k = 'kritzel_' + i.wo; const n = s.merke[k] = ((s.merke[k] || 0) + 1); sichern(); ui.toast('<b>Kritzelei</b><span>' + l[(n - 1) % l.length] + '</span>'); return; }
      case 'giessen': s.merke.gegossen = (s.merke.gegossen || 0) + 1; sichern(); ui.toast(s.merke.gegossen > 3 ? '<b>Kevin, der Kaktus</b><span>Schon wieder Wasser? Kevin guckt sehr böse.</span>' : '<b>Gegossen</b><span>Die Tomaten danken. Glaubst du.</span>'); return;
      case 'korb': {
        const modus = await new Promise((fertig) => {
          const k = ui.ebeneAuf('spiel', '<h2>🏀 Korb am Hof</h2><p class="ly-leer">Was spielst du?</p><div class="ly-d-optionen ly-bb-wahl">' +
            '<button type="button" data-m="laufen"><b>Frei laufen und werfen</b><small>60 Sekunden · dribbeln, von überall werfen, Dreier zählen 3 · Rekord: ' + (s.merke.korbLaufRekord || 0) + ' Punkte</small></button>' +
            '<button type="button" data-m="frei"><b>Freiwürfe</b><small>5 Würfe · Rekord: ' + (s.merke.korbRekord || 0) + ' von 5</small></button>' +
            '<button type="button" data-m="dreier"><b>Dreier</b><small>weiter weg, grüner Streifen schmaler · Rekord: ' + (s.merke.dreierRekord || 0) + ' von 5</small></button>' +
            '<button type="button" data-m="horse"><b>H-O-R-S-E gegen Ben</b><small>Wer trifft, wenn der andere verfehlt, gibt einen Buchstaben · ' + (s.merke.horseSiege || 0) + ' Siege</small></button></div>' +
            '<button type="button" class="ly-link" data-m="">✕ Doch nicht</button>');
          const zu = (m) => { document.removeEventListener('keydown', esc, true); ui.ebeneZu(); fertig(m); };
          const esc = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); zu(''); } };
          document.addEventListener('keydown', esc, true);
          k.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => zu(b.dataset.m); });
        });
        if (!modus) return;
        const t = await freiwurf({ modus, gegner: 'Ben' });
        if (modus === 'laufen') { const r = t || {}; const alt = s.merke.korbLaufRekord || 0; s.merke.korbLaufRekord = Math.max(alt, r.punkte || 0); s.merke.korbTreffer = (s.merke.korbTreffer || 0) + (r.treffer || 0); sichern();
          ui.toast('<b>🏀 ' + (r.punkte || 0) + ' Punkte in 60 Sekunden</b><span>' + (r.treffer || 0) + ' von ' + (r.wuerfe || 0) + ' getroffen · ' + ((r.punkte || 0) > alt ? 'Neuer Rekord!' : 'Rekord: ' + s.merke.korbLaufRekord) + '</span>', (r.punkte || 0) > alt ? 'ly-t-ent' : ''); return; }
        if (modus === 'horse') { const r = ui.letzteRunde || {}; if (r.sieg) s.merke.horseSiege = (s.merke.horseSiege || 0) + 1; sichern();
          ui.toast('<b>' + (r.sieg ? 'Du gewinnst H-O-R-S-E!' : 'Ben gewinnt H-O-R-S-E') + '</b><span>' + (r.sieg ? 'Ben will eine Revanche.' : 'Nochmal? Übung macht den Wurf.') + '</span>', 'ly-t-herz'); return; }
        const key = modus === 'dreier' ? 'dreierRekord' : 'korbRekord';
        s.merke[key] = Math.max(s.merke[key] || 0, t); sichern(); if (modus === 'dreier') schwer('dreier', t >= 5); ui.toast('<b>' + t + ' von 5' + (modus === 'dreier' ? ' Dreier' : '') + '</b><span>Dein Rekord: ' + s.merke[key] + ' von 5.</span>'); return; }
      case 'skate': {
        const p = await skate(); if (p == null) return; s.merke.skateRekord = Math.max(s.merke.skateRekord || 0, p); sichern();
        // Ergebnis-Karte kommt schon aus spiel.js (skaten)
        return;
      }
      case 'tischtennis': {
        if (tt3d) {   // echtes Spiel an der Platte: bis 11 – gegen eine Spielfigur oder zu zweit am selben Gerät
          const pa = await gegnerWaehlen('Tischtennis', { zuZweit: true }); if (!pa) return;
          const r = await tt3d(pa); if (!r) return;
          if (r.zuZweit) {
            if (r.ich || r.er) { s.merke.ttZuZweit = (s.merke.ttZuZweit || 0) + 1; sichern(); ui.toast('<b>🏓 Tischtennis zu zweit · Blau ' + r.ich + ' : ' + r.er + ' Rot</b><span>' + (r.ich > r.er ? 'Blau gewinnt.' : r.er > r.ich ? 'Rot gewinnt.' : 'Unentschieden.') + ' Längster Ballwechsel: ' + r.laengster + '</span>', r.ich !== r.er ? 'ly-t-ent' : ''); }
            return;
          }
          s.merke.ttRekord = Math.max(s.merke.ttRekord || 0, r.laengster); s.merke.ttSiege = (s.merke.ttSiege || 0) + (r.sieg ? 1 : 0); schwer('tt', r.sieg && r.ich >= 11 && r.er <= 3);
          sichern();
          if (ui.spielbericht && r.st && Math.max(r.ich, r.er) >= 11) {   // fertiges Spiel: Spielbericht mit Note
            const st = r.st, quote = st.schlaege ? st.perfekt / st.schlaege : 0;
            const plus = (quote - 0.4) * 2.5 + st.smash * 0.08 + Math.min(20, r.laengster) * 0.03, abstand = (r.ich - r.er) * 0.12;
            const note = Math.round(Math.max(3.5, Math.min(10, 5.6 + plus + (r.sieg ? 0.6 : 0) + Math.max(-0.8, Math.min(0.8, abstand)))) * 10) / 10;
            await ui.spielbericht({ titel: 'Tischtennis', sieg: r.sieg, links: 'Du', rechts: pa.name, a: r.ich, b: r.er, note, mvp: note >= 8,
              rekord: r.laengster >= 5 && r.laengster >= s.merke.ttRekord ? 'Rekord-Ballwechsel: ' + r.laengster + ' Schläge' : '',
              werte: [['Perfekte Schläge', st.perfekt], ['Schmetterbälle', st.smash], ['Schnittbälle', st.schnitt], ['Längster Ballwechsel', r.laengster]] });
            return;
          }
          ui.toast('<b>' + (r.sieg ? 'Gewonnen ' : r.ich + r.er ? 'Spiel ' : 'Aufgehört ') + r.ich + ':' + r.er + '</b><span>Längster Ballwechsel: ' + r.laengster + (r.laengster && r.laengster >= s.merke.ttRekord ? ' – dein Rekord!' : ' · Rekord: ' + s.merke.ttRekord) + '</span>', r.sieg ? 'ly-t-ent' : '');
          return;
        }
        const pa = partner(); const b = await ui.tischtennis({ gegner: pa ? pa.name : '' }); s.merke.ttRekord = Math.max(s.merke.ttRekord || 0, b);
        sichern();
        ui.toast('<b>' + b + ' Ballwechsel</b><span>' + (b && b >= s.merke.ttRekord ? 'Dein bester bisher!' : 'Dein Rekord: ' + s.merke.ttRekord + '.') + '</span>');
        return;
      }
      case 'spiegel': { const n = s.merke.spiegel = (s.merke.spiegel || 0) + 1; sichern(); ui.toast('<b>Spiegel</b><span>' + SPIEGEL[(n - 1) % SPIEGEL.length] + '</span>'); return; }
      case 'drucker': { const n = s.merke.drucker = Math.min(DRUCKER.length, (s.merke.drucker || 0) + 1); sichern(); ton('klack'); ui.toast('<b>3D-Drucker</b><span>' + DRUCKER[n - 1] + '</span>'); return; }
      case 'roboter': { const n = s.merke.roboter = (s.merke.roboter || 0) + 1; sichern(); ton('pling'); ui.toast('<b>Roboter vom Coding-Club</b><span>' + ROBOTER[(n - 1) % ROBOTER.length] + '</span>'); return; }
      case 'bonbon': {   // Sekretariat: eins pro Person (und Abschnitt) – das Kärtchen hat ein Auge darauf
        if (s.merke.bonbonSchritt === s.schritt) { ui.toast('<b>🍬 Eins pro Person</b><span>Das Kärtchen schaut dich an. Du lässt das Glas zu.</span>'); return; }
        const n = s.merke.bonbons = (s.merke.bonbons || 0) + 1; s.merke.bonbonSchritt = s.schritt; ton('klack'); sichern();
        ui.toast('<b>🍬 ' + ['Zitrone', 'Himbeere', 'Pfefferminz', 'Kirsche', 'Apfel'][(n - 1) % 5] + '</b><span>' + (n === 5 ? 'Auf dem Kärtchen steht jetzt mit Kuli: „Bester Kunde 🙂“' : 'Eins pro Person. Du hältst dich dran.') + '</span>');
        return;
      }
      case 'ballrunde': {
        if (!ballrunde) return;
        const r = await ballrunde({ rekord: s.merke.ballrundeRekord || 0 }); if (!r) return;
        s.merke.ballrundeSpiele = (s.merke.ballrundeSpiele || 0) + 1;
        const neu = r.best > (s.merke.ballrundeRekord || 0); if (neu) s.merke.ballrundeRekord = r.best; sichern();
        if (r.best && await ui.ergebnis({ titel: 'Ballrunde', sterne: r.best >= 30 ? 3 : r.best >= 15 ? 2 : r.best >= 6 ? 1 : 0, gross: r.best, einheit: r.best === 1 ? 'Punkt' : 'Punkte', rekord: neu && r.best > 3, werte: [['Rekord', s.merke.ballrundeRekord || 0], ['Runden', s.merke.ballrundeSpiele]] })) return tu(i);
        return; }
      case 'elfmeter': {   // fünf Schüsse, die beste Freundin / der beste Freund im Tor (sonst Ben)
        if (elfmeterAktiv()) return;
        const pa = partner();
        const r = await elfmeter({ keeperId: pa ? pa.id : 'ben', keeperName: pa ? pa.name : 'Ben', rekord: s.merke.elfmeterRekord || 0 });
        if (!r || (r.schuss !== undefined && r.schuss < 5)) return;   // vorher aufgehört
        s.merke.elfmeterSpiele = (s.merke.elfmeterSpiele || 0) + 1;
        const neu = r.tore > (s.merke.elfmeterRekord || 0); if (neu) s.merke.elfmeterRekord = r.tore; s.merke.elfSerie = r.tore >= 5 ? (s.merke.elfSerie || 0) + 1 : 0; sichern(); schwer('elf', s.merke.elfSerie >= 3);
        if (await ui.ergebnis({ titel: 'Elfmeter gegen ' + (pa ? pa.name : 'Ben'), sterne: r.tore >= 5 ? 3 : r.tore >= 4 ? 2 : r.tore >= 2 ? 1 : 0, gross: r.tore + ' : ' + (5 - r.tore), einheit: 'Tore', rekord: neu && r.tore > 1, werte: [['Rekord', (s.merke.elfmeterRekord || 0) + ' / 5'], ['Runden', s.merke.elfmeterSpiele]] })) return tu(i);
        return;
      }
      case 'volley': {   // Ballwechsel mit der besten Freundin / dem besten Freund (sonst Ben)
        if (volleyAktiv()) return;
        const pa = partner();
        const r = await volley({ partnerId: pa ? pa.id : 'ben', partnerName: pa ? pa.name : 'Ben', rekord: s.merke.volleyRekord || 0 });
        if (!r || r.match) return;   // Spiel 4 gegen 4: Auswertung schon in spiel.js
        s.merke.volleySpiele = (s.merke.volleySpiele || 0) + 1;
        const neu = r.best > (s.merke.volleyRekord || 0); if (neu) s.merke.volleyRekord = r.best; sichern();
        if (await ui.ergebnis({ titel: 'Volleyball mit ' + (pa ? pa.name : 'Ben'), sterne: r.best >= 20 ? 3 : r.best >= 12 ? 2 : r.best >= 5 ? 1 : 0, gross: r.punkte, einheit: 'Punkte', rekord: neu && r.best > 3, werte: [['Längster Ballwechsel', r.best], ['Rekord', s.merke.volleyRekord || 0]] })) return tu(i);
        return;
      }
      case 'pirouette': eisbahn.pirouette(); return;
      case 'eisSlalom': {
        for (;;) {
          const r = await eisbahn.slalom(); if (!r) return;
          const alt = s.merke.eisBest || 0, rekord = !alt || r.zeit < alt; if (rekord) s.merke.eisBest = r.zeit; s.merke.eisSlalom = (s.merke.eisSlalom || 0) + 1; s.merke.eisMedaille = Math.max(s.merke.eisMedaille || 0, r.sterne); sichern(); ton('melodie2');
          const n = await ui.ergebnis({ titel: 'Eis-Slalom', sterne: r.sterne, gross: r.zeit.toFixed(1).replace('.', ','), einheit: 'Sekunden', rekord: rekord && alt > 0, werte: [['Beste Zeit', s.merke.eisBest.toFixed(1).replace('.', ',') + ' s'], ['Gold ab', '24 s']] });
          if (!n) return;
        }
      }
      case 'schneemann': {
        const r = await schneemann.start({ farbe: farbeOben() });
        if (r.fertig && !r.schon) { s.merke.schneemann = (s.merke.schneemann || 0) + 1; s.merke.schneemannBau = schneemann.daten(); sichern(); ui.toast('<b>⛄ Fertig!</b><span>Dein Schneemann steht auf dem Hof – mit Schal in deiner Farbe.</span>', 'ly-t-ent'); }
        return;
      }
      case 'bodenweg': bodenweg.start(); return;
      case 'fangen': fangen.start(); return;
      case 'posten': posten.start(); return;
      case 'hofbau': hofTafel(); return;
      case 'hofmusik': hofbau.musik(); return;
      case 'hoffeuer': hofbau.zuenden(); return;
      case 'schneeSetzen': schneemann.absetzen(); return;
      case 'tanzen': {   // Pausenraum: Rhythmus-Spiel (tanz.js) – Punkte, Combo, Sterne
        const r = await tanzen(); if (!r || r.abbruch) return;
        const alt = s.merke.tanzRekord || 0, neu = r.punkte > alt; if (neu) s.merke.tanzRekord = r.punkte;
        s.merke.tanz = (s.merke.tanz || 0) + 1; s.merke.tanzSterne = Math.max(s.merke.tanzSterne || 0, r.sterne || 0); sichern();
        ui.toast('<b>💃 ' + r.punkte + ' Punkte' + (neu && alt ? ' – neuer Rekord!' : '') + '</b><span>' + '⭐'.repeat(r.sterne || 0) + (r.sterne ? ' ' : '') + 'Rekord: ' + (s.merke.tanzRekord || 0) + '</span>', r.sterne >= 3 ? 'ly-t-ent' : undefined);
        return;
      }
      case 'arcade': {   // Pausenraum: Spielautomat „Kevin rennt“ – Highscore
        const r = await arcade({ rekord: s.merke.kevinRekord || 0 }); if (!r) return;
        s.merke.kevin = (s.merke.kevin || 0) + 1; const neu = r.punkte > (s.merke.kevinRekord || 0); if (neu) s.merke.kevinRekord = r.punkte; sichern();
        ui.toast('<b>🌵 Kevin rennt: ' + r.punkte + ' Punkte</b><span>' + (neu ? 'Neuer Rekord! Er steht jetzt auf der Rekord-Tafel.' : 'Rekord: ' + (s.merke.kevinRekord || 0)) + '</span>', neu ? 'ly-t-ent' : undefined);
        return;
      }
      case 'billard': {   // Pausenraum: Billard gegen eine Mitspielerin / einen Mitspieler
        const pa = await gegnerWaehlen('Billard', { zuZweit: true }); const r = await billard(pa); if (!r || r.abbruch) return;
        if (r.zuZweit) { s.merke.billardZuZweit = (s.merke.billardZuZweit || 0) + 1; sichern(); ui.toast('<b>🎱 Billard zu zweit · ' + (r.blau ? 'Blau' : 'Rot') + ' gewinnt</b><span>Revanche?</span>', 'ly-t-ent'); return; }
        if (r.gewonnen) besiegt(s, 'billardBesiegt', pa ? pa.id : 'dario', 'Billard-Profi');
        s.merke.billard = (s.merke.billard || 0) + 1; if (r.gewonnen) s.merke.billardSiege = (s.merke.billardSiege || 0) + 1; sichern(); schwer('billard', r.gewonnen && r.st && r.st.ich.serie >= 5);
        if (ui.spielbericht && r.st) {   // Spielbericht mit Note
          const ich = r.st.ich, er = r.st.er, quote = ich.stoesse ? ich.kugeln / ich.stoesse : 0;
          const plus = (quote - 0.35) * 3 + ich.serie * 0.15 - ich.fouls * 0.25, note = Math.round(Math.max(3.5, Math.min(10, 5.6 + plus + (r.gewonnen ? 0.6 : 0) + Math.max(-0.8, Math.min(0.8, (ich.kugeln - er.kugeln) * 0.1)))) * 10) / 10;
          await ui.spielbericht({ titel: 'Billard', sieg: r.gewonnen, links: 'Du', rechts: pa ? pa.name : 'Dario', a: ich.kugeln + (r.gewonnen ? 1 : 0), b: er.kugeln + (r.gewonnen ? 0 : 1), note, mvp: note >= 8,
            rekord: ich.serie >= 4 ? ich.serie + ' Kugeln am Stück' : '',
            werte: [['Kugeln versenkt', ich.kugeln], ['Stöße', ich.stoesse], ['Beste Serie', ich.serie], ['Fouls', ich.fouls]] });
          return;
        }
        ui.toast('<b>🎱 ' + (r.gewonnen ? 'Gewonnen!' : 'Verloren – knapp.') + '</b><span>' + (r.gewonnen ? '„Revanche. In der nächsten Pause.“' : '„Gut gespielt. Nochmal?“') + '</span>', r.gewonnen ? 'ly-t-ent' : undefined);
        return;
      }
      case 'kicker': {   // Pausenraum: kurzes Duell – Spaß, kein Druck; das Ergebnis ist mal so, mal so
        const pa = kicker ? await gegnerWaehlen('Tischkicker', { zuZweit: true }) : null;
        const r = kicker ? await kicker(pa) : { ich: 3 + Math.floor(Math.random() * 4), er: 3 + Math.floor(Math.random() * 4) };
        if (pa && pa.zuZweit) {   // zu zweit: kein Sieg über eine Spielfigur, nur das Ergebnis
          if (r && (r.ich || r.er)) { s.merke.kickerZuZweit = (s.merke.kickerZuZweit || 0) + 1; sichern(); ui.toast('<b>⚽ Kicker zu zweit · Blau ' + r.ich + ' : ' + r.er + ' Rot</b><span>' + (r.ich > r.er ? 'Blau gewinnt.' : r.er > r.ich ? 'Rot gewinnt.' : 'Unentschieden.') + ' Revanche?</span>', r.ich !== r.er ? 'ly-t-ent' : ''); }
          return;
        }
        if (r && r.ich > r.er) besiegt(s, 'kickerBesiegt', pa ? pa.id : 'dario', 'Kicker-Champion');
        if (!r || (!r.ich && !r.er)) return;   // gleich wieder aufgehört
        const { ich, er } = r;
        s.merke.kicker = (s.merke.kicker || 0) + 1; if (ich > er) s.merke.kickerSiege = (s.merke.kickerSiege || 0) + 1; ton('klack'); sichern(); schwer('kicker', !!kicker && ich >= 5 && er === 0);
        if (ui.spielbericht && r.st && Math.max(ich, er) >= 5) {   // fertiges Spiel: Spielbericht mit Note
          const st = r.st, plus = ich * 0.22 + st.hammer * 0.05 + st.torwart * 0.4 + Math.max(0, st.serie - 1) * 0.12 - Math.max(0, st.schuesse - ich * 3) * 0.02 - 0.9;
          const note = Math.round(Math.max(3.5, Math.min(10, 5.6 + plus + (ich > er ? 0.6 : 0) + Math.max(-0.8, Math.min(0.8, (ich - er) * 0.15)))) * 10) / 10;
          await ui.spielbericht({ titel: 'Tischkicker', sieg: ich > er, remis: ich === er, links: 'Du', rechts: pa ? pa.name : 'Dario', a: ich, b: er, note, mvp: note >= 8,
            rekord: st.torwart ? '🧤 Torwart-Tor!' : st.serie >= 3 ? st.serie + ' Tore in Folge' : '',
            werte: [['Tore', ich], ['Schüsse', st.schuesse], ['Hammerschüsse', st.hammer], ['Beste Serie', st.serie]] });
          return;
        }
        const SPRUCH = ich > er ? ['„Revanche! Morgen!“', '„Der Kicker klemmt links. Ehrlich!“'] : ich < er ? ['„Gut gespielt. Echt.“', '„Nächstes Mal tauschen wir die Seiten.“'] : ['„Unentschieden. Das Beste.“'];
        ui.toast('<b>⚽ Kicker ' + ich + ':' + er + '</b><span>' + SPRUCH[Math.floor(Math.random() * SPRUCH.length)] + '</span>', ich > er ? 'ly-t-ent' : '');
        return;
      }
      case 'jukebox': {   // Musik im Pausenraum wechseln (eigene synthetische Stücke)
        const LISTE = [['strand', 'Marimba'], ['markt', 'Gezupfte Saiten'], ['glimmer', 'Arpeggios'], ['leuchtturm', 'Alle zusammen']];
        const i = ((s.merke.jugendhausMusik || 0) + 1) % LISTE.length; s.merke.jugendhausMusik = i; s.merke.musikGewechselt = (s.merke.musikGewechselt || 0) + 1; sichern();
        ui.toast('<b>🎵 ' + LISTE[i][1] + '</b><span>Jemand nickt im Takt.</span>');
        return;
      }
      case 'ansage': if (ansageSpiel) await ansageSpiel(); return;
      case 'herz': if (herzSpiel) await herzSpiel(); return;
      case 'fahrt': if (fahrtSpiel) await fahrtSpiel(); return;
      case 'kueche': if (kuechenSpiel) await kuechenSpiel(); return;
      case 'kasse': if (kassenSpiel) await kassenSpiel(); return;
      case 'falle': if (fallenSpiel) await fallenSpiel(); return;
      case 'monat': if (monatSpiel) await monatSpiel(); return;
      case 'strom': if (stromSpiel) await stromSpiel(); return;
      case 'zimmer': if (zimmerSpiel) await zimmerSpiel(); return;
      case 'brems': if (bremsSpiel) await bremsSpiel(); return;
      case 'waesche': if (waescheSpiel) await waescheSpiel(); return;
      case 'rad': if (radSpiel) await radSpiel(); return;
      case 'besorg': if (besorgung) await besorgung.tu(); return;
      case 'laden': if (ladenSpiel) await ladenSpiel(); return;
      case 'notruf': if (notrufSpiel) await notrufSpiel(); return;
      case 'band': if (bandSpiel) await bandSpiel(); return;
      case 'bau': if (bauSpiel) await bauSpiel(); return;
      case 'augen': if (augenSpiel) await augenSpiel(); return;
      case 'tresor': if (tresorSpiel) await tresorSpiel(); return;
      case 'zeigs': if (zeigsSpiel) await zeigsSpiel(); return;
      case 'kuehl': if (kuehlSpiel) await kuehlSpiel(); return;
      case 'auftritt': if (auftrittSpiel) await auftrittSpiel(); return;
      case 'ruhe': if (ruheSpiel) await ruheSpiel(); return;
      case 'baby': if (babySpiel) await babySpiel(); return;
      case 'fokus': if (fokusSpiel) await fokusSpiel(); return;
      case 'wunde': if (wundeSpiel) await wundeSpiel(); return;
      case 'schlaf': if (schlafSpiel) await schlafSpiel(); return;
      case 'sauber': if (sauberSpiel) await sauberSpiel(); return;
      case 'gesicht': if (gesichtSpiel) await gesichtSpiel(); return;
      case 'morgen': if (morgenSpiel) await morgenSpiel(); return;
      case 'ohr': if (ohrSpiel) await ohrSpiel(); return;
      case 'palast': if (palastSpiel) await palastSpiel(); return;
      case 'maler': if (malerSpiel) await malerSpiel(); return;
      case 'feed': if (feedSpiel) await feedSpiel(); return;
      case 'kanu': if (kanuSpiel) await kanuSpiel(); return;
      case 'beruf': if (berufSpiel) await berufSpiel(); return;
      case 'rohr': if (rohrSpiel) await rohrSpiel(); return;
      case 'koch': if (kochSpiel) await kochSpiel(); return;
      case 'markt': if (marktSpiel) await marktSpiel(); return;
      case 'knips': if (knipsSpiel) await knipsSpiel(); return;
      case 'radweg': if (radwegSpiel) await radwegSpiel(); return;
      case 'tischrunde': if (tischrundeSpiel) await tischrundeSpiel(); return;
      case 'brief': if (briefSpiel) await briefSpiel(); return;
      case 'knack': if (knackSpiel) await knackSpiel(); return;
      case 'vortrag': if (vortragSpiel) await vortragSpiel(); return;
      case 'regal': if (regalSpiel) await regalSpiel(); return;
      case 'hundtreff': if (hundtreffSpiel) await hundtreffSpiel(); return;
      case 'service': if (serviceSpiel) await serviceSpiel(); return;
      case 'hemd': if (hemdSpiel) await hemdSpiel(); return;
      case 'umzug': if (umzugSpiel) await umzugSpiel(); return;
      case 'flug': if (flugSpiel) await flugSpiel(); return;
      case 'seitenlage': if (seiteSpiel) await seiteSpiel(); return;
      case 'bancomat': if (automatSpiel) await automatSpiel(); return;
      case 'feuer': if (feuerSpiel) await feuerSpiel(); return;
      case 'gespraech': if (gespraechSpiel) await gespraechSpiel(); return;
      case 'wohnung': if (wohnungSpiel) await wohnungSpiel(); return;
      case 'fuehrer': if (fahrSpiel) await fahrSpiel(); return;
      case 'packen': if (packenSpiel) await packenSpiel(); return;
      case 'lux': if (luxSpiel) await luxSpiel(); return;
      case 'globus': if (globusSpiel) await globusSpiel(); return;
      case 'beet': if (beet && i) await beet().tu(i.platz); return;
      case 'muster': if (musterStudio) await musterStudio(); return;
      case 'computer': if (roboLabor) await roboLabor(); return;
    }
  }
  return { liste, naechste, tu, rivaleHeute, spielGegen, spielZuZweit };
}
