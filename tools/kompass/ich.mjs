// KOMPASS #01 „Ich“ – Fassung 6 (8.12.2026, Feedback der Lehrperson): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: Gemeinsamkeiten-Blume statt Menschen-Bingo (klappt zu dritt), Lernkarte statt Klassenplakat, Gefühle-Würfel statt nur Pantomime,
//   Eisberg statt Ich-Satz-Treppe (Ich-Sätze kommen in #06, #09, #13), Fünf-Ecken-Situationen im Heft, Turm in zwei Runden mit Boxenstopp und Spielbericht,
//   Jonglieren mit Übungszeit, Runde 4 und Brücke zu den Stärken, Lernkurve und Trainingsplan, Taler und Paket-Karten zum Ausschneiden, echte Dilemmas mit Wechsel-Frage,
//   Zielwurf mit Ziele-Zuordnen, Ziel-Ticket mit viel Schreibplatz.
// Vier Kapitel à Doppelstunde: 1 Wer bin ich? · 2 Was brauche ich? · 3 Was kann ich? · 4 Was ist mir wichtig?
//   node tools/kompass/ich.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Stil, Bausteine und Ausgabe: basis.mjs. Figuren: peeps-ich.json (Open Peeps, CC0), erzeugt mit peeps-export.tsx.
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, I, ic, meta, zeilen, frage, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, kasten, feld, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode, kompassRose } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';
import { GEFUEHLE, BEDUERFNISSE, FAMILIEN, DIES_DAS, KLASSE_HILFT_GRUPPEN, ENERGIE_BILDER, ENERGIERAEUBER, TRICKS, GEF_LEISTE, BED_LEISTE, SITUATIONEN_23, IDEEN_GRUPPEN, MARKER, WIND_SAETZE, WOHLFUEHLORT,
  STAERKEN, WERTE, TALENT_IDEEN, TURM_ROLLEN, TURM_BERICHT, STOPP_SAETZE, WEITER_SAETZE, ERFOLGSREISE, AUKTION, DILEMMAS, DILEMMAS_EXTRA, ZIEL_IDEEN, HINDERNISSE, KOMPASS_ARME,
  BLUME_FRAGEN, WUERFEL, VERHALTEN, MEIN_VERHALTEN, ECKEN_SITUATIONEN, JONGLIER_HILFE, ZIELE_SORTIEREN } from './ich-daten.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-ich.json');
const KAP = kapitel({
  1: ['Wer bin ich?', 'Identität und Persönlichkeit'],
  2: ['Was brauche ich?', 'Bedürfnisse und Energie'],
  3: ['Was kann ich?', 'Stärken'],
  4: ['Was ist mir wichtig?', 'Werte und Ziele'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '01', thema: 'Ich', KAP, peep });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe, damit Verweise immer stimmen)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs. Nummer M1 … steht im Heft bei der Übung, im Lehrerheft und auf jeder Vorlage.
const MATERIAL = [
  ['lernkarte', 'Lernkarten', '1.4', 'lernkarte', 1, 'eine Karte pro Person · ausschneiden'],
  ['placemat', 'Placemat „Was Menschen brauchen“', '2.1', 'placemat', 2, 'auf A3 vergrößern · eins pro Gruppe'],
  ['raeuber', 'Energieräuber-Karten', '2.2', 'raeuber', 2, 'ein Satz pro Paar oder Dreiergruppe · ausschneiden'],
  ['matte', 'Matte „Ändern oder aushalten?“', '2.2', 'raeuber', 2, 'auf A3 vergrößern · eine pro Paar oder Dreiergruppe'],
  ['wuerfel', 'Gefühle-Würfel zum Basteln', '2.3', 'wuerfel', 2, 'einer pro Gruppe · oder ein normaler Würfel mit der Tabelle im Heft'],
  ['gefuehle', 'Gefühlskarten', '2.3', 'wuerfel', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['beduerfnisse', 'Bedürfniskarten', '2.3', 'eisberg', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['verhalten', 'Verhaltenskarten', '2.3', 'eisberg', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['eisberg', 'Eisberg-Matte', '2.3', 'eisberg', 2, 'auf A3 vergrößern · eine pro Gruppe'],
  ['ecken', 'Schilder „Fünf Ecken“', '2.4', 'ecken', 2, 'in fünf Ecken des Raums hängen'],
  ['staerken', 'Stärkenkarten', '3.2', 'staerken', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['rollen', 'Rollenkarten Turm-Challenge', '3.3', 'turm', 3, 'ein Bogen für zwei Teams · ausschneiden'],
  ['taler', 'Taler', '4.1', 'auktion', 4, 'ein Blatt pro Person (1000 Taler) · ausschneiden'],
  ['pakete', 'Paket-Karten', '4.1', 'auktion', 4, 'ausschneiden · an die Tafel hängen · wer ersteigert, bekommt die Karte'],
  ['werte', 'Wertekarten', '4.2', 'diamant', 4, 'ein Satz pro Paar · ausschneiden'],
  ['dilemma', 'Schilder Dilemma-Ecken A–D', '4.2', 'dilemma', 4, 'in vier Ecken des Raums hängen'],
  ['zielwurf', 'Markierungen Zielwurf', '4.3', 'zielwurf', 4, 'ein Bogen pro Gruppe · ausschneiden · auf den Boden legen'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;


// Nur in diesem Heft
const ICH_CSS = `
.mol-oben { display: grid; grid-template-columns: 76mm 1fr; gap: 5mm; align-items: center; flex: none; }
.mol-bsp { background: var(--sanft); border-radius: 3.5mm; padding: 2mm 3mm; }
.mol-bsp .lab { font-size: 8.5pt; color: var(--leise); font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
/* Übung 1.4: Experiment „Ruhe oder Lärm?“ und „Was hilft mir?“ */
.schritte s { text-decoration: line-through 0.5mm var(--k); font-weight: 700; }
.zf-paar { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5mm; flex: none; }
.zf { border: 0.6mm solid var(--zf); border-radius: 4mm; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.8mm; background: #fff; padding-bottom: 2.5mm; }
.zf-kopf { background: var(--zf); color: #fff; padding: 1.8mm 3.5mm; display: flex; align-items: center; justify-content: space-between; }
.zf-kopf .rn { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .1em; opacity: .9; }
.zf-kopf h3 { font-size: 15pt; display: flex; gap: 1.5mm; align-items: center; }
.zf-hin { font-size: 10pt; font-weight: 700; color: var(--zf); padding: 0 3.5mm; }
.zahlfeld { display: grid; grid-template-columns: repeat(8, 1fr); margin: 0 3.5mm; border: 0.4mm solid var(--zf); border-radius: 1.5mm; overflow: hidden; }
.zahlfeld span { aspect-ratio: 6 / 7; display: grid; place-items: center; font: 700 13pt 'Atkinson'; color: var(--tinte); }
.zahlfeld span.d { background: var(--zfz); }
.zf-fuss { display: grid; gap: 1.5mm; padding: 0 3.5mm; }
.zf .zahlkasten { color: var(--zf); } .zf .zahlkasten i { border-color: var(--zf); }
.zf-gs { display: flex; align-items: center; gap: 2mm; font-size: 10pt; font-weight: 700; color: var(--zf); white-space: nowrap; }
.zf-gs .e { font-family: 'Noto Color Emoji'; font-size: 14pt; letter-spacing: 2.5mm; }
.ergebnis-box { background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; display: grid; gap: 1.6mm; flex: none; }
.ergebnis-box .klein { font-size: 9.5pt; }
.hilft.spalten { grid-auto-flow: column; grid-template-rows: repeat(7, auto); gap: 1.5mm 4mm; }
.hilft.spalten div { min-height: 10mm; padding: 1mm 3mm; font-size: 10pt; line-height: 1.3; }
.abmachung.flach i { height: 9mm; }
.hilft .hk { display: flex; align-items: center; gap: 2mm; font: 700 11pt 'Bricolage'; color: var(--k); padding: 0 1mm; }
.hilft .hk .e { font-size: 13pt; }
/* Kapitel 3 */
.ausweis { border: 0.7mm solid var(--k); border-radius: 5mm; display: grid; grid-template-columns: 52mm 1fr; overflow: hidden; flex: none; background: #fff; }
.aw-kopf { grid-column: 1 / -1; background: var(--k); color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 2mm 4mm; font: 700 11pt 'Bricolage'; letter-spacing: .08em; text-transform: uppercase; }
.aw-kopf span:last-child { opacity: .8; font-size: 8.5pt; }
.aw-bild { margin: 3mm; border: 0.5mm dashed var(--km); border-radius: 3mm; min-height: 48mm; display: grid; place-items: center; align-content: center; gap: 2mm; text-align: center; font-size: 9pt; color: var(--leise); padding: 3mm; }
.aw-bild .ic { color: var(--k); font-size: 14pt; }
.aw-felder { display: grid; gap: 2.5mm; padding: 3mm 4mm 4mm 0; align-content: center; }
.aw-felder .satz { font-size: 10.5pt; }
.aw-felder .e { font-size: 12pt; color: var(--k); width: 5mm; }
.jong { display: grid; grid-template-columns: 1fr 33mm 1fr 33mm 1fr; gap: 2mm; align-items: stretch; flex: none; }
.jr { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; align-content: space-between; font-size: 9.5pt; }
.jr .rn { font: 700 11pt 'Bricolage'; }
.jr .zahlkasten { color: #fff; } .jr .zahlkasten i { border-color: #fff; }
.jt { background: #fdf0d8; border-radius: 3.5mm; padding: 2mm 2.4mm; font-size: 8.8pt; display: grid; gap: .8mm; align-content: start; }
.jt b { color: #a35f00; font-family: 'Bricolage'; } .jt .e { font-size: 13pt; }
.saeulen { display: grid; grid-template-columns: 8mm repeat(3, 1fr); gap: 0 4mm; min-height: 50mm; }
.saeulen .achse { display: flex; flex-direction: column-reverse; justify-content: space-between; font-size: 7.5pt; color: var(--leise); text-align: right; padding-bottom: 5mm; }
.saeulen .sl { display: flex; flex-direction: column; }
.saeulen .zellen { flex: 1; display: grid; grid-template-rows: repeat(20, 1fr); border: 0.4mm solid var(--k); border-radius: 1mm; }
.saeulen .zellen span { border-top: 0.2mm solid var(--km); } .saeulen .zellen span:first-child { border-top: 0; }
.saeulen .lab { text-align: center; font: 700 9pt 'Bricolage'; color: var(--k); height: 6mm; line-height: 6mm; }
/* Kapitel 4 */
table.auktion { width: 100%; border-collapse: collapse; flex: none; }
table.auktion th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .06em; text-align: left; padding: 0 1.5mm 1mm; }
table.auktion td { border-top: 0.3mm solid var(--linie); padding: 1mm 1.5mm; font-size: 10.5pt; font-weight: 700; vertical-align: middle; }
table.auktion td.n { width: 7mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.auktion td .e { font-size: 13pt; }
table.auktion td:nth-child(3), table.auktion td:nth-child(4) { width: 34mm; }
table.auktion td i { display: inline-block; width: 28mm; height: 7.2mm; border: 0.45mm solid var(--k); border-radius: 1.5mm; vertical-align: middle; }
.diamant { display: grid; gap: 2.5mm; justify-items: center; flex: none; position: relative; }
.diamant .dr { display: flex; gap: 3mm; }
.diamant .df { width: 46mm; height: 16mm; border: 0.5mm solid var(--k); border-radius: 3mm; position: relative; background: #fff; }
.diamant .dr:first-of-type .df { background: var(--kz); border-width: 0.8mm; }
.diamant .df b { position: absolute; top: 1mm; left: 2mm; font: 700 8pt 'Bricolage'; color: var(--k); }
.diamant .dlab { position: absolute; left: 0; font: 700 9.5pt 'Bricolage'; color: var(--k); }
.diamant .oben { top: 4mm; } .diamant .unten { bottom: 4mm; }
.dilemmas { display: grid; gap: 2.5mm; flex: none; }
.dil { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1.6mm; }
.dil-t { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2.5mm; align-items: flex-start; }
.dil-t .n { background: var(--k); color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; flex: none; }
.dil-o { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 4mm; font-size: 9.8pt; }
.dil-o span { display: flex; align-items: center; gap: 1.5mm; }
.dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-w { display: flex; flex-wrap: wrap; gap: 1mm 1.5mm; align-items: center; font-size: 8.8pt; }
.dil-w > span:first-child { font-weight: 700; color: var(--k); margin-right: 1mm; }
.dil-w > span:not(:first-child) { background: var(--sanft); border-radius: 99px; padding: .3mm 2mm .3mm 1mm; display: inline-flex; gap: .8mm; align-items: center; }
.woop { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.ws { border: 0.6mm solid var(--w); border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 1.5mm; align-content: start; position: relative; }
.ws .wn { position: absolute; top: 2.5mm; right: 3mm; width: 7mm; height: 7mm; border-radius: 50%; background: var(--w); color: #fff; display: grid; place-items: center; font: 700 10pt 'Bricolage'; }
.ws > .e { font-size: 18pt; line-height: 1; } .ws > b { font: 700 13pt 'Bricolage'; color: var(--w); } .ws p { font-size: 10pt; }
.ws .ideen > span:not(.lab) { font-size: 8.5pt; }
.ws .tricks { font-size: 9.5pt; }
.gesichter { display: flex; gap: 4mm; font-family: 'Noto Color Emoji'; font-size: 20pt; justify-content: center; padding: 2mm 0; }
.kompass-gross { display: grid; grid-template-columns: 1fr 62mm 1fr; grid-template-rows: minmax(34mm, auto) 62mm minmax(34mm, auto); gap: 3mm; flex: 1 1 auto; }
.kg-feld { border: 0.7mm solid var(--f); border-radius: 4mm; padding: 2.5mm 3.5mm; display: grid; gap: .8mm; align-content: start; background: #fff; }
.kg-feld b { font: 700 12.5pt 'Bricolage'; color: var(--f); } .kg-feld span { font-size: 9pt; color: var(--leise); }
.kg-n { grid-column: 1 / -1; grid-row: 1; justify-self: center; width: 112mm; }
.kg-s { grid-column: 1 / -1; grid-row: 3; justify-self: center; width: 112mm; }
.kg-o { grid-column: 3; grid-row: 2; } .kg-w { grid-column: 1; grid-row: 2; }
.kg-mitte { grid-column: 2; grid-row: 2; }

/* ---------------- Fassung 6 */
/* 1.2 Gemeinsamkeiten-Blume */
.blume { position: relative; width: 184mm; height: 126mm; flex: none; margin: 0 auto; }
.blatt { position: absolute; width: 58mm; height: 39mm; margin: -19.5mm 0 0 -29mm; border-radius: 50%; background: var(--kz); border: 0.5mm solid var(--km); display: flex; flex-direction: column; justify-content: center; padding: 3mm 10mm; gap: 1mm; }
.blatt .nm { font: 700 9pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: flex-end; }
.blatt .nm i { flex: 1; border-bottom: 0.35mm solid var(--k); height: 5mm; }
.blatt .lab { font-size: 7.8pt; color: var(--leise); text-align: center; }
.blatt .lz, .mitte .lz { border-bottom: 0.3mm dotted var(--leise); height: 5.4mm; flex: none; }
.mitte { position: absolute; width: 64mm; height: 64mm; left: 92mm; top: 64mm; margin: -32mm 0 0 -32mm; border-radius: 50%; background: #fff; border: 0.8mm solid var(--k); z-index: 2; display: flex; flex-direction: column; justify-content: center; padding: 6mm 10mm; gap: .6mm; text-align: center; }
.mitte b { font: 700 10pt/1.15 'Bricolage'; color: var(--k); }
.mitte .pkt { display: flex; justify-content: center; align-items: center; gap: 2mm; font: 700 8.5pt 'Bricolage'; color: var(--k); margin-top: 1mm; }
.mitte .pkt i { width: 12mm; height: 6mm; border: 0.4mm solid var(--k); border-radius: 1.5mm; }
/* 1.4 Lernkarte (Vorschau im Heft) */
.lk-mini { border: 0.5mm dashed var(--k); border-radius: 3mm; background: #fff; padding: 2.5mm 3mm; display: grid; gap: 1.2mm; font-size: 8.5pt; transform: rotate(-2deg); }
.lk-mini b { font: 700 10pt 'Bricolage'; color: var(--k); }
.lk-mini span { border-bottom: 0.3mm solid var(--linie); padding-bottom: 1mm; color: var(--leise); }
/* 2.3 Gefühle-Würfel */
.wuerfel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.8mm; flex: none; }
.wuerfel > div { display: grid; grid-template-columns: 8mm 1fr; gap: 0 2mm; align-items: center; background: #fff; border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.6mm 2.4mm; }
.wuerfel .wz { grid-row: span 2; width: 8mm; height: 8mm; border-radius: 2mm; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 11pt 'Bricolage'; }
.wuerfel b { font: 700 10pt 'Bricolage'; color: var(--k); display: flex; gap: 1.2mm; align-items: center; }
.wuerfel b .e { font-family: 'Noto Color Emoji'; font-size: 11pt; }
.wuerfel p { font-size: 8.4pt; line-height: 1.25; color: var(--tinte); }
.sit.eng > div { padding: 2.4mm 0; font-size: 11pt; }
/* 2.3 Eisberg */
.eisberg-zeile { display: grid; grid-template-columns: 1fr; flex: none; }
.mein-eis { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 6mm; align-items: end; flex: none; }
.satzbox { background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 2mm; flex: none; }
.satzbox .gross { display: flex; align-items: flex-end; gap: 2mm; font: 700 12.5pt 'Bricolage'; color: var(--k); white-space: nowrap; }
.satzbox .gross .l { flex: 1; border-bottom: 0.4mm solid var(--k); height: 9mm; }
.satzbox .bsp { font-size: 9.5pt; color: var(--leise); }
/* 2.4 Fünf Ecken mit Situationen */
.esit { display: grid; flex: none; }
.esit > div { display: grid; grid-template-columns: 6mm 1fr auto; gap: 3mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 0.9mm 0; font-size: 10.3pt; }
.esit .n { font: 700 10pt 'Bricolage'; color: var(--k); }
.esit .fk { display: flex; gap: 1.4mm; }
.esit .fk span { width: 7.6mm; height: 7.6mm; border-radius: 50%; border: 0.35mm solid var(--km); display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 10.5pt; }
.kompass-zeile.eng { grid-template-columns: 70mm 1fr; }
/* 3.3 Turm: Spielbericht */
.bericht { display: grid; grid-template-columns: 1fr 1fr; gap: 0 5mm; flex: none; }
.bericht > span { display: grid; grid-template-columns: 5mm 1fr; gap: 0 2mm; align-items: start; border-bottom: 0.3mm solid var(--linie); padding: 1mm 0; font-size: 9.8pt; }
.bericht i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; margin-top: .3mm; }
.bericht small { grid-column: 2; font-size: 8pt; color: var(--leise); }
.runden-zeile { display: flex; align-items: center; gap: 6mm; flex-wrap: wrap; flex: none; }
/* 3.4 Jonglieren */
.jr4 { background: var(--kz); border: 0.5mm dashed var(--k); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; font-size: 9.5pt; align-content: start; }
.jr4 .rn { font: 700 11pt 'Bricolage'; color: var(--k); }
.saeulen.vier { grid-template-columns: 8mm repeat(4, 1fr); min-height: 44mm; }
/* 3.4 Lernkurve und Trainingsplan */
.verbinden.eng .vb-spalte { gap: 1.4mm; } .verbinden.eng .vb { min-height: 8.4mm; padding: 1.2mm 3mm; font-size: 10pt; } .verbinden.eng .vb-kopf { font-size: 10pt; }
.plan { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.4mm 4mm; display: grid; gap: 1mm; flex: none; }
.plan h3 { font-size: 12.5pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.plan .satz { font-size: 10.5pt; }
.plan .bsp { font-size: 8.8pt; color: var(--leise); }
/* 4.2 Dilemmas mit Wechsel-Frage */
.dil-u { display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 2mm; font-size: 9pt; }
.dil-u .lab { font-weight: 700; color: var(--k); }
.dil-u .wchip { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm .2mm 1.2mm; display: inline-flex; gap: 1mm; align-items: center; font-weight: 700; }
.dil-u .wchip .e { font-family: 'Noto Color Emoji'; font-size: 10pt; }
.dil-u .oder { color: var(--leise); }
.dil-u .sp { flex: 1; }
.dil-u > span.kr { display: inline-flex; gap: 1.2mm; align-items: center; }
.dil-u i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.dil-t .kurz { color: var(--k); }
/* 4.3 Ziele zuordnen */
table.ergebnis.eng td { padding-top: .6mm; padding-bottom: .6mm; } table.ergebnis.eng td i { height: 7mm; }
.zsort { display: grid; flex: none; }
.zsort > div { display: grid; grid-template-columns: 1fr repeat(3, 17mm); align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 0.9mm 0; font-size: 10pt; }
.zsort > div.kopf { border-bottom: 0.45mm solid var(--k); font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .04em; text-align: center; }
.zsort > div.kopf span:first-child { text-align: left; }
.zsort i { justify-self: center; width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 50%; }
/* 4.3 Ziel-Ticket */
.ticket { border: 0.7mm solid var(--k); border-radius: 5mm; flex: 1 1 auto; display: flex; flex-direction: column; background: #fff; position: relative; min-height: 0; }
.ticket::before, .ticket::after { content: ""; position: absolute; top: 37%; width: 9mm; height: 9mm; border-radius: 50%; background: #fff; border: 0.7mm solid var(--k); z-index: 2; }
.ticket::before { left: -5.2mm; } .ticket::after { right: -5.2mm; }
.tk-kopf { background: var(--k); color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 2.6mm 6mm; border-radius: 4.2mm 4.2mm 0 0; }
.tk-kopf b { font: 700 13pt 'Bricolage'; letter-spacing: .12em; text-transform: uppercase; display: flex; gap: 2mm; align-items: center; }
.tk-kopf .bis { display: flex; gap: 2mm; align-items: flex-end; font-size: 9.5pt; font-weight: 700; }
.tk-kopf .bis i { width: 30mm; border-bottom: 0.4mm solid #fff; height: 5mm; }
.tk-teil { padding: 3mm 6mm; display: grid; gap: 1.6mm; align-content: start; }
.tk-h { display: flex; align-items: center; gap: 2mm; font: 700 12pt 'Bricolage'; color: var(--tk, var(--k)); }
.tk-h .n { width: 6.4mm; height: 6.4mm; border-radius: 50%; background: var(--tk, var(--k)); color: #fff; display: grid; place-items: center; font-size: 9.5pt; flex: none; }
.tk-h .e { font-family: 'Noto Color Emoji'; font-size: 13pt; }
.tk-h small { font: 400 9pt 'Atkinson'; color: var(--leise); }
.tk-l { border-bottom: 0.35mm solid var(--linie); height: 9.5mm; }
.tk-wert { display: flex; align-items: flex-end; gap: 2mm; font-size: 10pt; font-weight: 700; color: var(--k); }
.tk-wert .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 7mm; }
.tk-trenn { border-top: 0.5mm dashed var(--km); }
.tk-drei { display: grid; grid-template-columns: 0.9fr 1.05fr 1.25fr; }
.tk-drei > .tk-teil + .tk-teil { border-left: 0.5mm dashed var(--km); }
.tk-drei .tk-teil { padding: 3mm 4mm; }
.tk-drei p { font-size: 9.2pt; color: var(--leise); }
.tk-drei .gesichter { font-size: 16pt; gap: 2mm; padding: 1mm 0; justify-content: flex-start; }
.tk-drei .tricks { grid-template-columns: 1fr; font-size: 9pt; gap: 0; }
.tk-drei .tricks > span { padding: .8mm 0; }
.tk-wd { display: flex; align-items: flex-end; gap: 1.5mm; font: 700 11pt 'Bricolage'; color: var(--tk); }
.tk-wd .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 9mm; }
.tage { display: grid; grid-template-columns: repeat(14, 1fr); gap: 1.6mm; }
.tage span { aspect-ratio: 1; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 8pt 'Bricolage'; color: var(--leise); }
.tk-unter { padding: 2mm 6mm 3.5mm; display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; margin-top: auto; }
.tk-unter .satz { font-size: 9.5pt; color: var(--leise); }
.ideen.klein > span:not(.lab) { font-size: 8.4pt; padding: .4mm 2mm .4mm 1.2mm; }
.ideen.klein .e { font-size: 9.5pt; }
`;


// ---------------------------------------------------------------- Grafiken
function molekuel(n, rx, ry, ri, rc, b, h, beschriftung) {
  const cx = b / 2, cy = h / 2, gross = b > 150;
  const pos = Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  let s = `<svg viewBox="0 0 ${b} ${h}" width="100%" height="100%">`;
  for (const [x, y] of pos) s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#cbc6f5" stroke-width="${gross ? 0.8 : 0.6}"/>`;
  pos.forEach(([x, y], i) => {
    const t = beschriftung ? beschriftung[i] : null;
    s += `<circle cx="${x}" cy="${y}" r="${ri}" fill="${t && t[1] ? '#cbc6f5' : '#fff'}" stroke="#5a4fcf" stroke-width="${gross ? 0.7 : 0.5}"/>`;
    if (t) t[0].split('|').forEach((z, j, all) => (s += `<text x="${x}" y="${y + (j - (all.length - 1) / 2) * 4 + 1.2}" text-anchor="middle" font-family="Atkinson" font-size="3.3" fill="#1b2233">${esc(z)}</text>`));
    if (t && t[2]) s += `<text x="${x + ri * 0.55}" y="${y - ri * 0.62}" font-family="Noto Color Emoji" font-size="4.6">${t[2]}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${rc}" fill="#eceafc" stroke="#5a4fcf" stroke-width="${gross ? 1 : 0.7}"/><text x="${cx}" y="${cy - rc + (gross ? 7 : 5)}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 4.6 : 3.4}" fill="#5a4fcf">ICH</text>`;
  if (beschriftung) s += `<text x="${cx}" y="${cy + 2.6}" text-anchor="middle" font-family="Atkinson" font-weight="700" font-size="4" fill="#1b2233">Malik</text>`;
  return s + '</svg>';
}

function energiekurve() {
  const x0 = 17, x1 = 178, y0 = 5, y1 = 52, uhr = [7, 9, 11, 13, 15, 17, 19, 21, 23];
  const xs = (i) => x0 + (i * (x1 - x0)) / (uhr.length - 1);
  let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${(y1 - y0) / 2}" fill="#eefaf6"/><rect x="${x0}" y="${(y0 + y1) / 2}" width="${x1 - x0}" height="${(y1 - y0) / 2}" fill="#f7f8fa"/>`;
  for (let i = 0; i < uhr.length; i++) g += `<line x1="${xs(i)}" y1="${y0}" x2="${xs(i)}" y2="${y1}" stroke="#dfe5e1" stroke-width="0.3"/><text x="${xs(i)}" y="${y1 + 5}" font-size="3.4" text-anchor="middle" fill="#5b6474" font-family="Atkinson">${uhr[i]} Uhr</text>`;
  for (const [y, t] of [[y0 + 2, 'viel'], [(y0 + y1) / 2 + 1, 'mittel'], [y1, 'wenig']]) g += `<text x="${x0 - 2}" y="${y}" font-size="3.4" text-anchor="end" fill="#5b6474" font-family="Atkinson">${t}</text>`;
  return `<svg viewBox="0 0 184 60" width="100%" style="height:60mm;flex:none">${g}<line x1="${x0}" y1="${(y0 + y1) / 2}" x2="${x1}" y2="${(y0 + y1) / 2}" stroke="#a6dfd1" stroke-width="0.4" stroke-dasharray="1.5 1.5"/>
    <line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#0e8a73" stroke-width="0.6"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#0e8a73" stroke-width="0.6"/></svg>`;
}

function radar() {
  const c = [62, 60], R = 38, fam = Object.values(FAMILIEN), n = fam.length;
  const pt = (i, r) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  let s = `<svg viewBox="0 0 124 116" width="100%" height="100%">`;
  for (let k = 5; k >= 1; k--) s += `<polygon points="${fam.map((_, i) => pt(i, (R * k) / 5).join(',')).join(' ')}" fill="${k % 2 ? '#f3faf8' : '#ffffff'}" stroke="#a6dfd1" stroke-width="0.4"/>`;
  fam.forEach((f, i) => {
    const [x, y] = pt(i, R); s += `<line x1="${c[0]}" y1="${c[1]}" x2="${x}" y2="${y}" stroke="${f.farbe}" stroke-width="0.7"/>`;
    for (let k = 1; k <= 5; k++) { const [px, py] = pt(i, (R * k) / 5); s += `<circle cx="${px}" cy="${py}" r="1.1" fill="#fff" stroke="${f.farbe}" stroke-width="0.45"/>`; }
    const [lx, ly] = pt(i, R + 9); s += `<text x="${lx}" y="${ly + 1.4}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="${f.farbe}">${esc(f.t)}</text>`;
  });
  for (let k = 1; k <= 5; k++) { const [px, py] = pt(0, (R * k) / 5); s += `<text x="${px + 2.4}" y="${py + 1.2}" font-family="Atkinson" font-size="2.8" fill="#5b6474">${k}</text>`; }
  return s + '</svg>';
}

// Übung 1.4: Zahlenfeld 8 × 8 mit den Zahlen 1–64 in fester Zufallsreihenfolge (Saatwert), Schachbrett-Muster zum leichteren Suchen
function zahlfeld(saat, n = 8) {
  let a = saat >>> 0;
  const zufall = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const z = Array.from({ length: n * n }, (_, i) => i + 1);
  for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; }
  return `<div class="zahlfeld">${z.map((x, i) => `<span${(Math.floor(i / n) + (i % n)) % 2 ? ' class="d"' : ''}>${x}</span>`).join('')}</div>`;
}
const zahlRunde = (nr, e, titel, hin, farbe, zart, saat) => `<div class="zf" style="--zf:${farbe};--zfz:${zart}">
  <div class="zf-kopf"><span class="rn">Runde ${nr}</span><h3><span class="e">${e}</span>${titel}</h3></div>
  <p class="zf-hin">${hin}</p>${zahlfeld(saat)}
  <div class="zf-fuss">${feld('Meine letzte Zahl:', '', 18)}<span class="zf-gs">So war es: <span class="e">😀😐🙁</span></span></div></div>`;

function diamant() {
  let n = 0;
  const reihe = (k) => `<div class="dr">${Array.from({ length: k }, () => `<div class="df"><b>${++n}</b></div>`).join('')}</div>`;
  return `<div class="diamant"><span class="dlab oben">⬆ am wichtigsten</span>${[1, 2, 3, 2, 1].map(reihe).join('')}<span class="dlab unten">weniger wichtig ⬇</span></div>`;
}

function zielbahnSvg() {
  let s = `<svg viewBox="0 0 184 30" width="100%" height="100%"><line x1="4" y1="24" x2="180" y2="24" stroke="#c9d0da" stroke-width="0.6"/>`;
  s += `<path d="M7 11 L21 11 L19 24 L9 24 Z" fill="#fbe3ea" stroke="#d4446c" stroke-width="0.7"/><text x="14" y="8" text-anchor="middle" font-family="Atkinson" font-size="3.4" fill="#5b6474">Korb</text>`;
  for (let m = 1; m <= 5; m++) { const x = 12 + m * 31; s += `<line x1="${x}" y1="18" x2="${x}" y2="26" stroke="#d4446c" stroke-width="0.8"/><text x="${x}" y="14" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#d4446c">${m} m</text><text x="${x}" y="29.6" text-anchor="middle" font-family="Atkinson" font-size="3.1" fill="#5b6474">${m} Punkt${m > 1 ? 'e' : ''} pro Treffer</text>`; }
  s += `<path d="M110 19 Q 62 -6 16 12" fill="none" stroke="#5b6474" stroke-width="0.5" stroke-dasharray="1.2 1.2"/><circle cx="110" cy="19.5" r="2" fill="#fff" stroke="#5b6474" stroke-width="0.5"/>`;
  return s + '</svg>';
}

// 2.1 Placemat mit fünf Feldern (Gruppe 3–5: freie Felder bleiben leer)
function placematSvg(gross) {
  const c = 50, R = 48, r = 18, n = 5, sw = gross ? 0.45 : 0.9, fs = gross ? 3.2 : 7;
  const pt = (rad, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [c + rad * Math.cos(a), c + 2 + rad * Math.sin(a)]; };
  const aus = Array.from({ length: n }, (_, i) => pt(R, i)), ein = Array.from({ length: n }, (_, i) => pt(r, i));
  let s = `<svg viewBox="0 0 100 100" width="100%" height="100%"><polygon points="${aus.map((p) => p.join(',')).join(' ')}" fill="#fff" stroke="#0e8a73" stroke-width="${sw}" stroke-linejoin="round"/>
    <polygon points="${ein.map((p) => p.join(',')).join(' ')}" fill="#dcf2ec" stroke="#0e8a73" stroke-width="${sw}" stroke-linejoin="round"/>`;
  for (let i = 0; i < n; i++) s += `<line x1="${ein[i][0]}" y1="${ein[i][1]}" x2="${aus[i][0]}" y2="${aus[i][1]}" stroke="#0e8a73" stroke-width="${sw}"/>`;
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) * 2 * Math.PI) / n - Math.PI / 2, d = gross ? 36 : 31; s += `<text x="${c + d * Math.cos(a)}" y="${c + 2 + d * Math.sin(a) + fs / 3}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#0e8a73">${gross ? 'Feld ' + (i + 1) : i + 1}</text>`; }
  s += `<text x="${c}" y="${c + 3}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 3.1 : 5.2}" fill="#0e8a73">${gross ? 'Mitte: Top 5' : 'Mitte'}</text>`;
  return s + '</svg>';
}

// 3.4 Säulen für vier Runden (Runde 4 in der nächsten Stunde)
const saeulen = () => `<div class="saeulen vier"><div class="achse">${[0, 5, 10, 15, 20].map((n) => `<span>${n}</span>`).join('')}</div>${[1, 2, 3, 4].map((r) => `<div class="sl"><div class="zellen">${'<span></span>'.repeat(20)}</div><span class="lab">Runde ${r}</span></div>`).join('')}</div>`;

// 1.2 Gemeinsamkeiten-Blume: Mitte = haben alle, Blütenblätter = nur ich
function blume() {
  const pos = [[92, 20], [141, 50], [124, 106], [60, 106], [43, 50]];
  return `<div class="blume">${pos.map(([x, y]) => `<div class="blatt" style="left:${x}mm;top:${y}mm"><span class="nm">Name<i></i></span><span class="lab">Das habe nur ich:</span><span class="lz"></span><span class="lz"></span></div>`).join('')}
    <div class="mitte"><b>Das haben wir alle gemeinsam</b>${'<span class="lz"></span>'.repeat(4)}<span class="pkt">Punkte <i></i></span></div></div>`;
}

// 2.3 Eisberg: was man sieht (Verhalten), darunter Gefühl und Bedürfnis
function eisbergSvg(gross) {
  const fs = gross ? 4.6 : 4, fk = gross ? 3.3 : 3.2;
  let s = `<svg viewBox="0 0 184 92" width="100%" height="100%"><rect x="0" y="0" width="184" height="24" fill="#f7fbfd"/><rect x="0" y="24" width="184" height="68" fill="#e3f1f8"/>
    <rect x="0" y="58" width="184" height="34" fill="#d3e8f3"/>
    <path d="M0 24 Q 8 22 16 24 T 32 24 T 48 24 T 64 24 T 80 24 T 96 24 T 112 24 T 128 24 T 144 24 T 160 24 T 176 24 T 192 24" fill="none" stroke="#5b9ec4" stroke-width="0.6"/>
    <polygon points="44,24 132,24 146,44 136,76 104,89 72,86 48,72 38,46" fill="#bfdcec" stroke="#5b9ec4" stroke-width="0.6" stroke-linejoin="round"/>
    <polygon points="62,24 74,10 84,4 96,9 106,17 116,24" fill="#ffffff" stroke="#5b9ec4" stroke-width="0.7" stroke-linejoin="round"/>
    <line x1="0" y1="58" x2="184" y2="58" stroke="#5b9ec4" stroke-width="0.35" stroke-dasharray="1.6 1.6"/>`;
  const zone = (y, t1, t2, farbe) => `<text x="150" y="${y}" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="${farbe}">${t1}</text><text x="150" y="${y + fs + 0.6}" font-family="Atkinson" font-size="${fk}" fill="#3d5566">${t2}</text>`;
  s += zone(11, 'Verhalten', 'Das sieht man.', '#1f2b4d') + zone(37, 'Gefühl', 'Das spürt die Person.', '#2f6f99') + zone(70, 'Bedürfnis', 'Das braucht sie.', '#0e5f86');
  if (!gross) {
    const bsp = (y, t) => `<text x="4" y="${y}" font-family="Atkinson" font-size="3.5" fill="#1b2233">${t}</text>`;
    s += `<text x="4" y="6" font-family="Bricolage" font-weight="700" font-size="3" fill="#5b6474" letter-spacing=".3">BEISPIEL</text>` + bsp(14, 'Noah knallt die Tür zu.') + bsp(40, 'genervt, müde') + bsp(74, 'Ruhe');
  }
  return s + '</svg>';
}

// 3.4 Lernkurve mit vier Phasen
function lernkurveSvg() {
  const x0 = 12, y0 = 52;
  let s = `<svg viewBox="0 0 184 58" width="100%" height="100%"><line x1="${x0}" y1="${y0}" x2="180" y2="${y0}" stroke="#a35f00" stroke-width="0.6"/><line x1="${x0}" y1="4" x2="${x0}" y2="${y0}" stroke="#a35f00" stroke-width="0.6"/>
    <text x="178" y="57" text-anchor="end" font-family="Atkinson" font-size="3.3" fill="#5b6474">üben, üben, üben →</text>
    <text x="9" y="28" text-anchor="middle" font-family="Atkinson" font-size="3.3" fill="#5b6474" transform="rotate(-90 9 28)">Können →</text>
    <path d="M14 50 C 30 49, 40 40, 56 36 C 70 33, 100 34, 112 33 C 124 32, 132 18, 148 12 C 158 8, 168 7, 178 6" fill="none" stroke="#e08a0b" stroke-width="1.4" stroke-linecap="round"/>`;
  const phase = (x, y, n, t1, t2) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#e08a0b"/><text x="${x}" y="${y + 1.2}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="3.6" fill="#fff">${n}</text>
    <text x="${x + 4.6}" y="${y - 3.4}" font-family="Bricolage" font-weight="700" font-size="3.5" fill="#a35f00">${t1}</text><text x="${x + 4.6}" y="${y + 0.6}" font-family="Atkinson" font-size="3" fill="#3d4450">${t2}</text>`;
  s += phase(22, 46, 1, 'Start', 'Alles ist neu und schwer.') + phase(54, 31, 2, 'Es geht voran', 'Du merkst: Es wird besser.');
  s += `<text x="${80}" y="${44}" font-family="Bricolage" font-weight="700" font-size="3.5" fill="#a35f00">Plateau</text><text x="80" y="48" font-family="Atkinson" font-size="3" fill="#3d4450">Es geht nicht weiter. Hier geben viele auf.</text><circle cx="90" cy="34" r="3.2" fill="#e08a0b"/><text x="90" y="35.2" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="3.6" fill="#fff">3</text>`;
  s += `<circle cx="140" cy="15" r="3.2" fill="#e08a0b"/><text x="140" y="16.2" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="3.6" fill="#fff">4</text><text x="146" y="24" font-family="Bricolage" font-weight="700" font-size="3.5" fill="#a35f00">Durchbruch</text><text x="146" y="28" font-family="Atkinson" font-size="3" fill="#3d4450">Auf einmal klappt es.</text>`;
  return s + '</svg>';
}

// Mein Kompass (Abschluss): Felder mit Seitenverweisen auf frühere Übungen
function kompassGross() {
  const c = 50;
  const pkt = (a, r) => [c + r * Math.sin((a * Math.PI) / 180), c - r * Math.cos((a * Math.PI) / 180)];
  let g = `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#f8f7fe" stroke="#cbc6f5" stroke-width="0.6"/>`;
  for (const a of [45, 135, 225, 315]) { const [t, l, r] = [pkt(a, 30), pkt(a - 90, 4), pkt(a + 90, 4)]; g += `<polygon points="${t} ${l} ${c},${c} ${r}" fill="#c9d0da"/>`; }
  [[0, 1], [90, 2], [180, 3], [270, 4]].forEach(([a, k]) => { const [t, l, r] = [pkt(a, 46), pkt(a - 90, 8), pkt(a + 90, 8)]; g += `<polygon points="${t} ${l} ${c},${c}" fill="${KAP[k].f}"/><polygon points="${t} ${r} ${c},${c}" fill="${KAP[k].m}"/>`; });
  g += `<circle cx="50" cy="50" r="13" fill="#fff" stroke="#1f2b4d" stroke-width="0.8"/><text x="50" y="49" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="6" fill="#1f2b4d">ICH</text><line x1="41" y1="56" x2="59" y2="56" stroke="#c9d0da" stroke-width="0.5"/></svg>`;
  const lage = ['n', 'o', 's', 'w'];
  return `<div class="kompass-gross">${KOMPASS_ARME.map(([k, t, h, m], i) => `<div class="kg-feld kg-${lage[i]}" style="--f:${KAP[k].f}"><b>${k} · ${t}</b><span>${h} (S. ${S(m)})</span></div>`).join('')}<div class="kg-mitte">${g}</div></div>`;
}

// 2.2 Matte: Kann ich ändern / kann ich nicht ändern
function einflussSvg(gross) {
  const fs = gross ? 4.2 : 5;
  return `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="#eef1f5" stroke="#9aa2b1" stroke-width="${gross ? 0.4 : 0.6}"/>
    <circle cx="50" cy="50" r="29" fill="#dcf2ec" stroke="#0e8a73" stroke-width="${gross ? 0.5 : 0.8}"/>
    <text x="50" y="${gross ? 9 : 11}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#5b6474">Kann ich nicht ändern</text>
    <text x="50" y="${gross ? 29 : 31}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="#0e8a73">Kann ich ändern</text></svg>`;
}


// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  // Umschlag
  s.push(deckel('Wer bin ich? Was brauche ich? Was kann ich? Was ist mir wichtig?', [['u-lina', 78], ['u-yusuf', 82], ['u-nele', 60], ['u-jana', 80], ['u-finn', 80], ['u-sami', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Du bist mehr als dein Name, deine Noten oder das, was andere über dich denken. In diesem Kapitel findest du heraus, wie du tickst, zu welchen Gruppen du gehörst, ob du eher laut oder eher leise bist und was dir in der Klasse hilft.', [
    ['1.1', 'Dies oder das?', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Ich bin viele: Molekül, Wind und Blume', meta(['uhr', '32 Min'], ['stift', 'zeichnen'], ['raum', 'Raum'])],
    ['1.3', 'Eher laut, eher leise? Mit Reise an den Wohlfühlort', meta(['uhr', '27 Min'], ['raum', 'Raum'], ['allein', 'Test'])],
    ['1.4', 'Ruhe oder Lärm? Experiment und Lernkarte', meta(['uhr', '22 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe'])],
  ], 'Was macht mich zu mir?', 'k1-kopf'));

  const pill = ([e, t]) => `<span class="pill"><span class="e">${e}</span>${esc(t)}</span>`;
  s.push(seite(1, `
    ${ueb('1.1', 'Dies oder das?', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <div class="teil"><b>1</b> Kreis in jeder Zeile ein, was eher zu dir passt. Nicht lange überlegen!</div>
    <table class="dd"><thead><tr><th></th><th></th><th></th><th></th><th class="tipp">Treffer</th></tr></thead><tbody>
      ${DIES_DAS.map(([a, b], i) => `<tr><td class="n">${i + 1}</td><td>${pill(a)}</td><td class="oder">oder</td><td>${pill(b)}</td><td class="tipp"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="zwei" style="grid-template-columns:1fr 50mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('paar')} <b>2</b> Partner-Raten</p>
        <ol class="schritte"><li>Dein Partner sieht dein Heft nicht. Er rät Zeile für Zeile laut, was du eingekreist hast.</li><li>Stimmt der Tipp, machst du ein Häkchen in die Spalte „Treffer“.</li><li>Zählt die Treffer. Dann tauscht ihr.</li></ol></div>
      <div class="treffer"><span>Treffer</span><i></i><span>von 15</span></div>
    </div>
    ${wissen('Andere sehen manches an dir, was du selbst nicht siehst. Und manches weißt nur du. Beides gehört zu dir.')}
  `));

  const bsp = [['große|Schwester', true, '⭐🏠'], ['Fußball', false, '❤️'], ['Portu-|giesisch', false, '🏠'], ['Luxem-|burgisch', false, '🏫'], ['Gaming', false, '❤️'], ['Rap', false, '']];
  s.push(seite(1, `${merk('molekuel')}
    ${ueb('1.2', 'Ich bin viele: mein Identitätsmolekül', meta(['uhr', '12 Min'], ['stift', 'zeichnen']))}
    <div class="mol-oben">
      <div class="mol-bsp"><div class="lab">So sieht das Molekül von Malik aus</div><div style="height:50mm">${molekuel(6, 42, 26, 10.5, 12, 120, 84, bsp)}</div></div>
      <div style="display:grid;gap:2mm"><p>Du bist nicht nur eine Sache. Du gehörst zu vielen Gruppen, und alle zusammen machen dich aus.</p>
        <ol class="schritte"><li>In die Mitte: dein Name oder ein kleines Bild von dir.</li><li>In jeden Kreis: eine Gruppe, zu der du gehörst, und ein kleines Zeichen dazu. <b>Du entscheidest, was du einträgst.</b></li><li>Dann setzt du die Zeichen unten an deine Kreise.</li></ol></div>
    </div>
    <div class="ideen"><span class="lab">Ideen:</span>${IDEEN_GRUPPEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}<span>… oder eigene</span></div>
    <div class="marker">${MARKER.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div style="flex:1 1 auto;min-height:0;display:flex">${molekuel(8, 66, 52, 18, 23, 184, 158)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der große Wind weht für alle, die …', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <div class="zwei" style="grid-template-columns:1fr 64mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} So geht das Spiel</p>
        <ol class="schritte"><li>Ihr sitzt im Stuhlkreis. Es gibt einen Stuhl weniger als Spieler. Seid ihr wenige, spielt eure Lehrerin oder euer Lehrer mit.</li><li>Wer in der Mitte steht, sagt: <b>„Der große Wind weht für alle, die …“</b> und etwas, das für ihn selbst stimmt.</li><li>Alle, für die es auch stimmt, stehen auf und suchen schnell einen neuen Platz. Nicht den Platz direkt daneben!</li><li>Wer keinen Platz findet, ist jetzt in der Mitte.</li></ol></div>
      <div class="sprecher" style="justify-content:center">${peep('k1-gruppe-a', 52)}<div class="blase" style="margin-bottom:26mm">Der große Wind weht für alle, die Geschwister haben!</div></div>
    </div>
    <div class="regel">${ic('schloss')} <span><b>Regeln:</b> Nur Sätze über dich selbst. Nur Sätze, die niemanden bloßstellen. Wer nicht aufstehen will, bleibt sitzen.</span></div>
    <div class="teil"><b>!</b> Dir fällt nichts ein? Nimm einen dieser Sätze.</div>
    <div class="wind">${WIND_SAETZE.map((x) => `<span>… ${esc(x)}</span>`).join('')}</div>
    ${wissen('Bei diesem Spiel siehst du schnell: Mit vielen in der Klasse hast du mehr gemeinsam, als du denkst. Und manches hast du nur mit wenigen gemeinsam. Beides ist gut.')}
    <div class="ankreuzen"><b>Wie oft bist du aufgestanden?</b><span><i></i> 0–2</span><span><i></i> 3–5</span><span><i></i> mehr als 5</span></div>
  `));

  // 1.2 neu (Fassung 6): Gemeinsamkeiten-Blume statt Menschen-Bingo – klappt schon zu dritt
  s.push(seite(1, `
    ${ueb('1.2', 'Die Gemeinsamkeiten-Blume', meta(['uhr', '10 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Was habt ihr <b>alle</b> gemeinsam? Und was hat <b>nur einer</b> von euch? Findet es heraus. Das klappt schon zu dritt.</p>
    ${aktion('gruppe', 'So geht das Spiel', ['Jede Person schreibt ihren Namen auf ein Blütenblatt. Seid ihr zu dritt? Dann spielt eure Lehrerin oder euer Lehrer mit.', 'Fragt euch gegenseitig aus. Was für <b>alle</b> stimmt, kommt in die Mitte. Jede Gemeinsamkeit ist ein Punkt.', 'Was nur für eine Person stimmt, kommt auf ihr Blütenblatt.', 'Zu einfach zählt nicht: „Wir gehen alle in diese Schule“ gibt keinen Punkt.'])}
    ${ideen('Fragen:', BLUME_FRAGEN).replace('class="ideen"', 'class="ideen klein"')}
    ${blume()}
    <div class="satz"><b style="color:var(--k)">Das hat mich überrascht:</b><span class="l"></span></div>
  `));

  const aussagen = ['Nach einem langen Tag will ich vor allem meine Ruhe.', 'In einer neuen Gruppe rede ich schnell mit.', 'Ich denke lieber erst nach, bevor ich etwas sage.', 'Wenn es laut und voll ist, bekomme ich gute Laune.', 'Am Wochenende bin ich am liebsten mit vielen Leuten unterwegs.'];
  const test = [
    ['Nach einem langen Schultag …', 'will ich Leute treffen.', 'will ich meine Ruhe.'],
    ['In einer neuen Gruppe …', 'rede ich schnell mit.', 'schaue ich erst mal zu.'],
    ['Wenn ich nachdenke, …', 'rede ich dabei laut.', 'denke ich erst still nach.'],
    ['Am Wochenende …', 'bin ich mit vielen unterwegs.', 'treffe ich lieber ein, zwei Leute.'],
    ['Bei Gruppenarbeiten …', 'rede und präsentiere ich gern.', 'schreibe oder plane ich lieber.'],
    ['Mit Freunden …', 'telefoniere ich lieber.', 'schreibe ich lieber.'],
    ['Eine laute Party …', 'gibt mir Energie.', 'macht mich nach einer Weile müde.'],
    ['Etwas Neues lernen …', 'probiere ich gleich mit anderen aus.', 'übe ich lieber erst allein.'],
    ['In der Pause …', 'bin ich mitten in der Gruppe.', 'bin ich gern mit einer Person.'],
    ['Wenn ich Stress habe, …', 'rede ich mit jemandem darüber.', 'ziehe ich mich erst zurück.'],
  ];
  s.push(seite(1, `
    ${ueb('1.3', 'Eher laut, eher leise?', meta(['uhr', '27 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="ll-kopf">${peep('k1-leise', 30)}<div class="ll-balken"><span>eher leise</span><span>eher laut</span></div>${peep('k1-laut', 36)}</div>
    <div class="teil"><b>1</b> Aufstellung im Raum. Danach machst du ein Kreuz, wo du gestanden hast.</div>
    <div class="skala">${aussagen.map((a) => `<div class="aussage">${esc(a)}</div><div class="reihe"><i></i><i></i><i></i><i></i><i></i></div>`).join('')}<div class="ende-lab"><span>stimmt gar nicht</span><span>stimmt genau</span></div></div>
    <div class="teil"><b>2</b> Dein Selbsttest: Kreuz bei jeder Zeile A oder B an.</div>
    <table class="test">${test.map(([st, a, b], i) => `<tr><td class="n">${i + 1}</td><td class="st">${esc(st)}</td><td><span class="opt"><i></i><b>A</b> ${esc(a)}</span></td><td><span class="opt"><i></i><b>B</b> ${esc(b)}</span></td></tr>`).join('')}</table>
    <div class="zaehlen">${ic('stift')} <span>Zähl, wie oft du <b>A</b> angekreuzt hast:</span><i></i><span>Auf der nächsten Seite steht, was das heißt.</span></div>
  `));

  const zahlen = (von, bis, bg, fg) => `<div class="zz" style="background:${bg};color:${fg}">${Array.from({ length: bis - von + 1 }, (_, i) => `<span>${von + i}</span>`).join('')}</div>`;
  const typ = (t, bg, fg, z2) => `<div class="typ" style="background:${bg};color:${fg}"><h4>${t}</h4><dl>${z2.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
  s.push(seite(1, `${merk('wohlfuehl')}
    <div class="teil"><b>3</b> Dein Ergebnis: Such deine Zahl. Darunter steht, was zu dir passen könnte.</div>
    <div class="typen">
      <div class="spalte">${zahlen(0, 3, KAP[1].z, KAP[1].f)}${typ('Eher leise', KAP[1].z, '#1b2233', [['Energie holst du dir', 'allein oder mit wenigen Leuten, in Ruhe.'], ['Deine Stärken', 'zuhören, nachdenken, genau arbeiten.'], ['Manchmal schwer', 'vor vielen reden, laute Pausen.'], ['Was dir hilft', 'Zeit zum Nachdenken, bevor du antwortest.']])}</div>
      <div class="spalte">${zahlen(4, 6, KAP[1].m, KAP[1].f)}${typ('In der Mitte', KAP[1].m, '#1b2233', [['Energie holst du dir', 'mal mit anderen, mal allein.'], ['Deine Stärken', 'du verstehst beide Seiten und passt dich an.'], ['Manchmal schwer', 'zu merken, was du gerade brauchst.'], ['Was dir hilft', 'dich zu fragen: Brauche ich jetzt Leute oder Ruhe?']])}</div>
      <div class="spalte">${zahlen(7, 10, KAP[1].f, '#ffffff')}${typ('Eher laut', KAP[1].f, '#ffffff', [['Energie holst du dir', 'mit anderen, wenn etwas los ist.'], ['Deine Stärken', 'Schwung, schnell Kontakt, mutig reden.'], ['Manchmal schwer', 'warten, still arbeiten, andere ausreden lassen.'], ['Was dir hilft', 'Pausen mit Bewegung, Aufgaben mit Reden.']])}</div>
    </div>
    <div class="ankreuzen"><b>Stimmt das für dich?</b><span><i></i> ja</span><span><i></i> ein bisschen</span><span><i></i> nein</span></div>
    ${wissen('Fachleute nennen das <b>Introversion</b> (eher leise) und <b>Extraversion</b> (eher laut). Es ist ein Teil deiner Persönlichkeit, kein Fehler und keine Note. Die meisten Menschen liegen irgendwo in der Mitte.')}
    <div class="reise">${ic('herz')} <span><b>4 Reise an deinen Wohlfühlort.</b> Deine Lehrerin oder dein Lehrer liest eine kurze Reise vor. Du schließt die Augen oder schaust auf einen Punkt am Boden und stellst dir einen Ort vor, an dem du dich richtig wohlfühlst. Danach zeichnest du ihn.</span></div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deinen Wohlfühlort.</b> Mit allem, was dazugehört: Wer ist da? Was hörst du? Was machst du?</span></div></div>
  `));

  // 1.4 (7.12.2026): Jeder misst still für sich. Niemand muss laut sprechen, sich zeigen oder etwas vorführen.
  s.push(seite(1, `${merk('experiment')}
    ${ueb('1.4', 'Das Experiment: Ruhe oder Lärm?', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Kannst du gut denken, wenn es laut ist? Das testest du jetzt. Du arbeitest allein und still. <b>Niemand muss etwas sagen oder zeigen.</b></p>
    ${vorhersage('Wann findest du mehr Zahlen?', ['in Ruhe', 'mit Lärm', 'gleich viele'])}
    <div class="zwei" style="grid-template-columns:1fr 30mm;align-items:center">
      ${aktion('stift', 'So geht es', ['Bei „Los!“ streichst du die Zahlen der Reihe nach durch: <s>1</s>, <s>2</s>, <s>3</s> …', 'Nach einer Minute kommt „Stopp!“. Trag deine letzte Zahl ein.', 'Kreis ein, wie es sich angefühlt hat.', 'In Runde 2 wird es laut. Du arbeitest einfach weiter.'])}
      ${peep('k1-leise', 38)}
    </div>
    <div class="zf-paar">
      ${zahlRunde(1, '🤫', 'In Ruhe', '1 Minute. Alles ist still.', KAP[1].f, KAP[1].z, 14)}
      ${zahlRunde(2, '🔊', 'Mit Lärm', '1 Minute. Fang wieder bei 1 an.', '#d4446c', '#fbe3ea', 27)}
    </div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Lärm kostet Konzentration, oft ohne dass man es merkt. Am meisten stören Stimmen, die man versteht. Manche Menschen stört Lärm stark, andere kaum. Darum braucht nicht jeder dasselbe, um gut zu lernen.')}
  `));

  // 1.4 Fassung 6: Lernkarte statt Klassenplakat (in kleinen Gruppen ist ein Plakat nicht anonym; die Karte bleibt bei der Lehrperson)
  s.push(seite(1, `${merk('lernkarte')}
    ${ueb('1.4', 'Was hilft mir beim Lernen?', meta(['uhr', '10 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe']))}
    ${teil(1, `Schau auf dein Ergebnis von Seite ${S('experiment')}. Kreuz an.`)}
    <div class="ergebnis-box">
      ${ankreuzen('Bei mir war es:', ['in Ruhe mehr', 'mit Lärm mehr', 'fast gleich'])}
      ${ankreuzen('Der Lärm hat mich gestört:', ['sehr', 'ein bisschen', 'gar nicht'])}
      <p class="klein">Fast gleich heißt: höchstens 2 Zahlen Unterschied.</p>
    </div>
    ${teil(2, 'Kreuz drei Sätze an, die dir am meisten helfen.')}
    <div class="hilft spalten">${KLASSE_HILFT_GRUPPEN.map(([e, t, l], g) => `<span class="hk"><span class="e">${e}</span>${esc(t)}</span>` + l.map(([e2, t2], i) => `<div><span class="n">${g * l.length + i + 1}</span><i></i><span class="e">${e2}</span><span>${esc(t2)}</span></div>`).join('')).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 52mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} <b>3</b> Meine Lernkarte ${mat(M.lernkarte)}</p><p>Schreib deine drei Nummern auf die Lernkarte und gib sie deiner Lehrerin oder deinem Lehrer. <b>Nur sie oder er liest die Karte.</b> Danach hört ihr, welche Nummern mehrmals gewählt wurden, ohne Namen. Eine oder zwei davon werden eure Abmachung.</p></div>
      <div class="lk-mini"><b>Meine Lernkarte</b><span>Name</span><span>Das hilft mir: Nummer</span><span>Lärm stört mich:</span></div>
    </div>
    <div class="abmachung flach"><b>Unsere Abmachung: Nummer</b><i></i><i></i></div>
    <div style="flex:1"></div>
    ${check(['Ich habe heute etwas Neues über mich erfahren.', 'Ich weiß, ob ich eher laut oder eher leise bin.', 'Ich weiß, was mir beim Lernen hilft.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Jeder Mensch braucht Dinge, damit es ihm gut geht: Schlaf und Essen, aber auch Freunde, Ruhe, Anerkennung oder das Gefühl, selbst entscheiden zu dürfen. Wer weiß, was er braucht, kann besser für sich sorgen und sagen, was ihm fehlt.', [
    ['2.1', 'Was Menschen brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Meine Energie', meta(['uhr', '35 Min'], ['allein', 'allein'], ['raum', 'Raum'], ['paar', 'zu zweit'])],
    ['2.3', 'Gefühle-Würfel und Eisberg', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['paar', 'zu zweit'])],
    ['2.4', 'Fünf Ecken und mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Was brauche ich, damit es mir gut geht?', 'k2-kopf'));

  const fams = Object.values(FAMILIEN);
  s.push(seite(2, `${merk('placemat')}
    ${ueb('2.1', 'Was Menschen brauchen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <div class="placemat-zeile"><div style="height:48mm">${placematSvg(false)}</div>
      <div style="display:grid;gap:2.5mm"><p style="font:700 14pt/1.2 Bricolage">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht? ${mat(M.placemat)}</p>
      <ol class="schritte"><li>Ihr sitzt um ein großes Blatt. Jeder hat ein Feld und schreibt still hinein. Freie Felder bleiben leer.</li><li>Lest reihum vor, was ihr geschrieben habt.</li><li>Einigt euch auf die fünf wichtigsten Dinge und schreibt sie in die Mitte.</li></ol></div></div>
    <div class="zwei">${frage('Meine Ideen', 5, 8)}${frage('Unsere Top 5 aus der Mitte', 5, 8)}</div>
    <div class="teil"><b>!</b> Fünf Familien von Bedürfnissen</div>
    <p>An der Tafel ordnet ihr eure Top 5 diesen fünf Familien zu.</p>
    <div class="familien">${fams.map((f) => `<div class="fam" style="background:${f.zart}"><span class="e">${f.e}</span><h4 style="color:${f.farbe}">${esc(f.t)}</h4><span>${esc(f.bsp)}</span></div>`).join('')}</div>
    ${wissen('Ob in Luxemburg, Brasilien oder Japan: Alle Menschen haben dieselben Grundbedürfnisse. Verschieden ist, <b>wie</b> wir sie erfüllen. Die eine findet Ruhe beim Lesen, der andere beim Zocken.')}
    ${fall('Freitagabend. Du bist todmüde und willst nur schlafen. Deine Freunde schreiben: „Alle kommen, nur du fehlst!“', 'Zwei Bedürfnisse, ein Abend. Welches geht vor?', ['Körper: schlafen', 'Miteinander: hingehen', 'etwas dazwischen'])}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Meine Energie', meta(['uhr', '35 Min'], ['allein', 'allein'], ['raum', 'Raum'], ['paar', 'zu zweit']))}
    <div class="kurven-kopf"><div style="display:grid;gap:1.5mm"><div class="teil"><b>1</b> Deine Energiekurve von gestern</div><p class="lead">Wann hattest du viel Energie, wann wenig? Zeichne eine Linie durch den Tag.</p></div>
      <div style="display:flex;gap:1mm;align-items:flex-end">${peep('k2-muede', 24)}${peep('k2-wach', 24)}</div></div>
    ${energiekurve()}
    <div class="teil"><b>2</b> Was gibt dir Energie, was kostet dich Energie?</div>
    <p>Mal bei jedem Bild einen Kreis aus: <b style="color:#0e8a73">grün +</b> = gibt mir Energie, <b style="color:#d4446c">rot −</b> = kostet mich Energie. Beides geht auch.</p>
    <div class="ebilder">${ENERGIE_BILDER.map(([e, t]) => `<div><span class="e">${e}</span><span class="t">${esc(t)}</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div>`).join('')}<div class="leer"><span class="t">eigenes:</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div><div class="leer"><span class="t">eigenes:</span><span class="pm"><i class="plus">+</i><i class="minus">−</i></span></div></div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} <b>3</b> Energie-Barometer im Raum</p><p>Eure Lehrerin oder euer Lehrer nennt Dinge wie „zwei Stunden zocken“ oder „Sport“. Stell dich auf die Linie: an das eine Ende, wenn es dir Energie gibt, an das andere, wenn es dich Energie kostet. Schau, wo die anderen stehen.</p></div>
  `));

  s.push(seite(2, `${merk('raeuber')}${merk('kraft')}
    <div class="teil"><b>4</b> Energieräuber: ändern oder aushalten?</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Zu zweit oder zu dritt mit den Energieräuber-Karten ${mat(M.raeuber, M.matte)}</p>
      <ol class="schritte"><li>Legt die Matte mit den zwei Kreisen vor euch.</li><li>Nehmt eine Karte nach der anderen: Kann man das ändern? Dann kommt sie in den inneren Kreis. Kann man es nicht ändern? Dann in den äußeren.</li><li>Sucht für zwei Karten im inneren Kreis einen Trick. Die Liste unten hilft.</li></ol></div>
    <div class="zwei" style="grid-template-columns:78mm 1fr;align-items:center">
      <div style="height:76mm">${einflussSvg(false)}</div>
      <div style="display:grid;gap:2mm"><p><b>Und bei dir?</b> Schreib deine zwei größten Energieräuber in den Kreis, in den sie gehören. Ein, zwei Wörter reichen.</p>
        <p class="klein">Bei Dingen im äußeren Kreis hilft oft: mit jemandem darüber reden und gut für dich sorgen.</p></div>
    </div>
    <div class="teil"><b>5</b> Mein Trick für diese Woche: Kreuz einen an.</div>
    <div class="tricks">${TRICKS.map(([e, t]) => `<span><i></i><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="zeichnen"><div class="lab">${ic('stift')} <span><b>Zeichne deine größte Kraftquelle.</b> Eine Person, ein Ort, eine Sache: Was gibt dir am meisten Kraft?</span></div></div>
  `));

  // 2.3 Fassung 6: Gefühle auf sechs Arten zeigen (nicht nur Pantomime)
  s.push(seite(2, `${merk('wuerfel')}
    ${ueb('2.3', 'Was steckt hinter dem Gefühl?', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['paar', 'zu zweit']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('wuerfel')} <b>1</b> Der Gefühle-Würfel ${mat(M.wuerfel, M.gefuehle)}</p>
      <p>Wer dran ist, zieht eine Gefühlskarte und würfelt. Der Würfel sagt, <b>wie</b> du das Gefühl zeigst. Die anderen raten das genaue Wort. „Sauer“ reicht nicht: Ist es genervt oder wütend?</p>
      <div class="wuerfel">${WUERFEL.map(([e, t, b], i) => `<div><span class="wz">${i + 1}</span><b><span class="e">${e}</span>${t}</b><p>${b}</p></div>`).join('')}</div></div>
    <div class="teil"><b>2</b> Was fühlst du, was brauchst du?</div>
    <p>Gefühle sind Botschaften. Hinter einem Gefühl steckt fast immer ein Bedürfnis. Lies jede Situation und such dir ein Gefühl (Zahl) und ein Bedürfnis (Buchstabe) aus. Arbeitet zu zweit.</p>
    <div class="leiste">${GEF_LEISTE.map(([e, t], i) => `<span><b>${i + 1}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="leiste bed">${BED_LEISTE.map(([e, t], i) => `<span><b>${String.fromCharCode(65 + i)}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="sit eng">${SITUATIONEN_23.map((t, i) => `<div><span class="n">${i + 1}</span><span class="t">${esc(t)}</span>${kasten('Gefühl', 11)}${kasten('Bedürfnis', 11)}</div>`).join('')}</div>
    ${wissen('Es gibt nicht nur eine richtige Antwort. Zwei Menschen können in derselben Situation ganz verschiedene Gefühle haben.')}
  `));

  // 2.3 Fassung 6: Eisberg statt Ich-Satz-Treppe (bleibt beim Thema „Was brauche ich?“; Ich-Sätze kommen in #06, #09 und #13)
  s.push(seite(2, `${merk('eisberg')}
    <div class="teil"><b>3</b> Der Eisberg: Was steckt hinter dem Verhalten?</div>
    <p class="lead">Von einem Eisberg sieht man nur die Spitze. Bei Menschen ist es genauso: Man sieht, was jemand tut. Das Gefühl und das Bedürfnis darunter sieht man nicht.</p>
    <div style="height:62mm;flex:none">${eisbergSvg(false)}</div>
    ${aktion('gruppe', `In der Gruppe mit der Eisberg-Matte ${mat(M.eisberg, M.verhalten, M.gefuehle, M.beduerfnisse)}`, ['Zieht eine Verhaltenskarte und legt sie auf die Spitze.', 'Was könnte die Person fühlen? Legt eine Gefühlskarte ins Wasser.', 'Was braucht sie? Legt eine Bedürfniskarte ganz nach unten.', 'Findet ihr noch eine Möglichkeit? Oft gibt es mehrere.'])}
    <div class="teil"><b>4</b> Mein Eisberg</div>
    <p>Was machst du oft, wenn dir etwas fehlt? Kreuz an.</p>
    ${tickliste([...MEIN_VERHALTEN], 3)}
    <div class="mein-eis"><div class="satz"><span>Dahinter steckt oft das Gefühl</span><span class="l"></span></div><div class="satz"><span>und das Bedürfnis</span><span class="l"></span></div></div>
    <div class="satzbox"><p style="font-weight:700;color:var(--k)">${ic('ohr')} <b>5</b> Sag, was du brauchst. Ohne Tür knallen.</p>
      <div class="gross"><span>Ich brauche gerade</span><span class="l"></span></div>
      <div class="gross"><span>Kannst du</span><span class="l"></span><span>?</span></div>
      <p class="bsp">Zum Beispiel: „Ich brauche gerade Ruhe. Kannst du die Musik leiser machen?“</p></div>
  `));

  // 2.4 Fassung 6: Situationen stehen im Heft
  s.push(seite(2, `${merk('ecken')}
    ${ueb('2.4', 'Mein Bedürfnis-Kompass', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} <b>1</b> Fünf Ecken ${mat(M.ecken)}</p><p>Eine Person liest eine Situation vor. Jeder geht in die Ecke, die für ihn passt, und kreist sie im Heft ein. Passen zwei Ecken? Dann erklärt euch, warum.</p>
      <div class="ecken">${fams.map((f) => `<span style="background:${f.zart};color:${f.farbe}"><span class="e">${f.e}</span>${esc(f.t)}</span>`).join('')}</div></div>
    <div class="esit">${ECKEN_SITUATIONEN.map(([t], i) => `<div><span class="n">${i + 1}</span><span>${esc(t)}</span><span class="fk">${fams.map((f) => `<span>${f.e}</span>`).join('')}</span></div>`).join('')}</div>
    <div class="teil"><b>2</b> Mein Kompass</div>
    <div class="kompass-zeile eng"><div style="height:56mm">${radar()}</div>
      <div style="display:grid;gap:2mm"><p>Wie gut waren deine Bedürfnisse in den letzten zwei Wochen erfüllt? Mach auf jeder Linie einen Punkt: <b>1</b> = gar nicht, <b>5</b> = sehr gut. Verbinde dann die Punkte.</p>
        <div class="satz"><span>Am kleinsten ist:</span><span class="l"></span></div><div class="satz"><span>Das könnte helfen:</span><span class="l"></span></div>
        <p class="klein">${ic('schloss')} Dein Kompass ist nur für dich.</p></div></div>
    <div style="flex:1"></div>
    ${check(['Ich weiß, was mir Energie gibt.', 'Ich kann sagen, was hinter einem Gefühl steckt.', 'Ich kann sagen, was ich brauche.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Jeder Mensch kann etwas, oft mehr, als er denkt. Manches hast du gelernt, zum Beispiel ein Instrument oder einen Trick mit dem Ball. Anderes steckt in dir, zum Beispiel Humor, Mut oder Geduld. In diesem Kapitel findest du deine Stärken, zeigst sie im Team und testest, ob man Können trainieren kann.', [
    ['3.1', 'Mein Geheimtalent', meta(['uhr', '12 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Stärken-Markt und Stärken-Geschenke', meta(['uhr', '32 Min'], ['gruppe', 'Gruppe'], ['stift', 'zeichnen'])],
    ['3.3', 'Die Turm-Challenge in zwei Runden', meta(['uhr', '25 Min'], ['gruppe', 'Team'])],
    ['3.4', 'Noch nicht! Jonglieren und mein Trainingsplan', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Was steckt in mir?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Mein Geheimtalent', meta(['uhr', '12 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jeder kann etwas, das die anderen nicht von ihm wissen. Wer kann was? Die Gruppe rät.</p>
    <div class="zwei" style="grid-template-columns:1fr 56mm;align-items:center">
      ${aktion('karten', 'So geht das Spiel', ['Schreib auf einen Zettel ein Talent, das kaum jemand in der Klasse von dir kennt. Kein Name auf den Zettel!', 'Falte den Zettel. Deine Lehrerin oder dein Lehrer sammelt alle ein.', 'Ein Zettel wird vorgelesen. Alle tippen: Wer ist das? Zeig auf eine Person.', 'Die Person mit dem Talent steht auf. Wenn sie will, zeigt sie es kurz.'])}
      ${peep('k3-talent', 58)}
    </div>
    ${ideen('Ideen:', TALENT_IDEEN)}
    <div class="satz"><b style="color:var(--k)">Mein Geheimtalent:</b><span class="l"></span></div>
    <div class="zaehlen">${ic('auge')} <span>So oft habe ich richtig getippt:</span><i></i><span>Zähl mit Strichen am Rand mit.</span></div>
    ${ankreuzen('Hat jemand dein Talent erraten?', ['ja', 'nein', 'fast'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k3-raten', 44), 'Das warst du? Echt jetzt?', 22)}
      ${sprecher(peep('k1-mitte', 46), 'Ja! Ich kann sogar mit beiden Händen gleichzeitig zeichnen.', 22)}
    </div>
    ${wissen('Manches Können hast du <b>gelernt</b>: ein Instrument, einen Trick, eine Sprache. Daneben gibt es <b>Stärken</b>, die in dir stecken: wie du bist, zum Beispiel mutig, geduldig oder lustig. Beides schaust du dir in diesem Kapitel an.')}
  `));

  s.push(seite(3, `${merk('staerken')}
    ${ueb('3.2', 'Der Stärken-Markt', meta(['uhr', '15 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe']))}
    ${teil(1, 'Lies alle 24 Stärken. Mach ein Kreuz ✗ bei den drei, die am besten zu dir passen.')}
    <div class="kraster">${STAERKEN.map((x) => `<div><span class="e">${x.e}</span><span>${esc(x.w)}<small>${esc(x.s)}</small></span><i></i></div>`).join('')}</div>
    ${teil(2, 'Stärken-Geschenke')}
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('gruppe', `In der Gruppe mit den Stärkenkarten ${mat(M.staerken)}`, ['Legt alle Stärkenkarten offen auf den Tisch.', 'Such für jede Person in deiner Gruppe eine Karte aus. Welche Stärke hast du bei ihr schon gesehen?', 'Gib ihr die Karte und sag einen Satz dazu: <b>„Ich habe gesehen, wie du …“</b>', 'Mal bei jeder Karte, die du bekommst, einen Stern ★ in das Kästchen oben.'])}
      ${peep('k3-team', 54)}
    </div>
    ${wissen('Forscher haben 24 Stärken gefunden, die Menschen in sehr vielen Ländern und Kulturen wichtig finden. Jeder Mensch hat alle 24 in sich, aber nicht alle gleich stark. Deine stärksten drei bis fünf nennt man <b>Top-Stärken</b>.')}
  `));

  s.push(seite(3, `${merk('ausweis')}
    ${teil(3, 'Mein Stärken-Ausweis: Schau auf deine Kreuze und Sterne.')}
    <div class="ausweis">
      <div class="aw-kopf"><span>Stärken-Ausweis</span><span>Kompass #01</span></div>
      <div class="aw-bild">${ic('stift')}<span>Zeichne dich oder ein Zeichen für dich.</span></div>
      <div class="aw-felder">
        <div class="satz"><span>Name</span><span class="l"></span></div>
        <div class="satz"><span class="e">✗</span><span>Diese Stärke sehe ich bei mir:</span><span class="l"></span></div>
        <div class="satz"><span class="e">★</span><span>Diese Stärke hat mir jemand geschenkt:</span><span class="l"></span></div>
        <div class="satz"><span class="e">💪</span><span>Diese Stärke will ich noch stärker machen:</span><span class="l"></span></div>
      </div>
    </div>
    ${teil(4, 'Reise zu einem Moment, in dem du etwas geschafft hast')}
    <div class="reise">${ic('herz')} <span>Deine Lehrerin oder dein Lehrer liest eine kurze Reise vor. Du schließt die Augen oder schaust auf einen Punkt am Boden und erinnerst dich an einen Moment, in dem du etwas geschafft hast. Danach zeichnest du ihn als <b>Comic in drei Bildern</b>.</span></div>
    <div class="comic">${['Vorher: Das war schwer.', 'Das habe ich gemacht.', 'Geschafft! So hat es sich angefühlt.'].map((t, i) => `<div><span class="cn">${i + 1}</span><span class="ct">${t}</span></div>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Diese Stärke hat mir dabei geholfen:</b><span class="l"></span></div>
  `));

  // 3.3 Fassung 6: zwei Runden mit Boxenstopp, Spielbericht statt Applaus und „Welche Stärken habt ihr gezeigt?“
  s.push(seite(3, `${merk('turm')}
    ${ueb('3.3', 'Die Turm-Challenge', meta(['uhr', '25 Min'], ['gruppe', 'Team']))}
    <p class="lead">Baut im Team einen Turm, so hoch wie möglich. Er muss allein stehen, mindestens zehn Sekunden lang. Ihr baut <b>zweimal</b>. Schafft ihr es, in Runde 2 höher zu bauen?</p>
    <div class="zwei" style="grid-template-columns:1fr 1fr 36mm;align-items:center">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Material pro Runde</p><ul class="mat"><li>10 Blatt Papier</li><li>50 cm Klebeband</li><li>1 Schere</li></ul></div>
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('uhr')} Zeit</p><ul class="mat"><li>Runde 1: 1 Min planen, 8 Min bauen</li><li>Boxenstopp: 2 Minuten</li><li>Runde 2: 8 Minuten bauen</li></ul></div>
      ${peep('k3-turm', 42)}
    </div>
    ${teil(1, `Wer macht was? Jeder wählt eine Rolle. Zu dritt hat eine Person zwei Rollen. ${mat(M.rollen)}`)}
    <div class="rollen" style="grid-template-columns:repeat(4,1fr)">${TURM_ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><i></i></div>`).join('')}</div>
    ${aktion('uhr', 'So läuft die Challenge', ['Runde 1: Planen, bauen, dann Hände weg. Die Prüferin oder der Prüfer misst.', '<b>Boxenstopp:</b> Was hat gehalten? Was ist umgekippt? Einigt euch auf <b>eine</b> Änderung.', 'Runde 2: Ein neuer Turm mit neuem Material. Ihr dürft die Rollen tauschen.', 'Messen und vergleichen: Hat die Änderung geholfen?'], 2)}
    <div class="runden-zeile">${feld('Runde 1:', 'cm', 16)}${feld('Runde 2:', 'cm', 16)}<div class="satz" style="flex:1"><span>Unsere Änderung:</span><span class="l"></span></div></div>
    ${teil(3, 'Spielbericht: Was hast du beim Bauen gemacht? Kreuz an, was stimmt.')}
    <div class="bericht">${TURM_BERICHT.map(([t, st]) => `<span><i></i><span>${esc(t)}</span><small>→ ${esc(st)}</small></span>`).join('')}</div>
    ${wissen('Oft bauen die Teams am höchsten, die früh einen kleinen Turm testen und ihn dann verbessern. Wer nur plant und erst am Ende baut, erlebt oft, dass alles umfällt. Ausprobieren, scheitern, besser machen: So lernt man.')}
  `));

  // 3.4 Fassung 6: Übungszeit zwischen den Runden, Runde 4 nach einer Nacht Schlaf, Brücke zu den Stärken
  s.push(seite(3, `${merk('jonglieren')}
    ${ueb('3.4', 'Noch nicht! Das Jonglier-Experiment', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <p class="lead">Auf Seite ${S('staerken')} hast du deine Stärken gefunden. Aber hat man eine Stärke einfach, oder kann man sie trainieren? Testet es mit etwas, das fast niemand kann: <b>Jonglieren mit zwei Bällen</b>. Jeder knüllt zwei Blätter Altpapier zu Bällen.</p>
    ${vorhersage('In Runde 3 schaffe ich …', ['weniger', 'gleich viele', 'mehr Fänge'])}
    <div class="jong">
      <div class="jr"><span class="rn">Runde 1</span><p>Wirf die zwei Bälle abwechselnd von einer Hand in die andere. Zähl 30 Sekunden lang jeden Fang.</p>${kasten('Fänge', 14)}</div>
      <div class="jt"><span class="e">💡</span><b>Tipp 1 · 2 Min üben</b><p>Wirf im Bogen bis auf Augenhöhe. Schau auf den höchsten Punkt, nicht auf die Hände.</p></div>
      <div class="jr"><span class="rn">Runde 2</span><p>30 Sekunden. Zähl wieder jeden Fang.</p>${kasten('Fänge', 14)}</div>
      <div class="jt"><span class="e">💡</span><b>Tipp 2 · 2 Min üben</b><p>Wirf den zweiten Ball erst, wenn der erste ganz oben ist.</p></div>
      <div class="jr"><span class="rn">Runde 3</span><p>Letzte Runde heute: 30 Sekunden.</p>${kasten('Fänge', 14)}</div>
    </div>
    <div class="zwei" style="grid-template-columns:1fr 58mm;align-items:stretch;flex:1;min-height:0">
      <div style="display:grid;gap:1.5mm;grid-template-rows:auto 1fr">${teil('!', 'Mal deine Fänge als Säulen aus.')}${saeulen()}</div>
      <div style="display:grid;gap:2.5mm;align-content:start">
        <div class="jr4"><span class="rn">Runde 4 · nächste Stunde</span><p>Ohne vorher zu üben: 30 Sekunden. Oft bist du nach einer Nacht Schlaf besser, auch ohne Training.</p>${kasten('Fänge', 14)}</div>
        ${ankreuzen('Vorhersage richtig?', ['ja', 'nein'])}</div>
    </div>
    <div class="teil"><b>?</b> Was hat dir am meisten geholfen? Kreuz an.</div>
    ${tickliste(JONGLIER_HILFE, 3)}
    ${wissen('Beim Üben bauen sich im Gehirn neue Verbindungen. Im Schlaf werden sie fester. Das gilt für Jonglieren genauso wie für Mut, Geduld oder Mathe. Darum heißt es nicht „Ich kann das nicht“, sondern: „Ich kann das <b>noch</b> nicht.“')}
  `));

  // 3.4 Fassung 6: Lernkurve und Trainingsplan statt Satz anmalen und Noch-nicht-Wand
  s.push(seite(3, `
    ${teil(1, 'Stopp-Satz oder Weiter-Satz? Verbinde jeden Stopp-Satz mit einem Weiter-Satz, der helfen würde.')}
    <div class="verbinden eng">
      <div class="vb-spalte stopp"><span class="vb-kopf">🛑 Stopp-Sätze</span>${STOPP_SAETZE.map((t) => `<span class="vb">${esc(t)}<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">✅ Weiter-Sätze</span>${WEITER_SAETZE.map((t) => `<span class="vb"><i></i>${esc(t)}</span>`).join('')}</div>
    </div>
    ${teil(2, 'Die Lernkurve: So sieht Lernen fast immer aus.')}
    <div style="height:44mm;flex:none">${lernkurveSvg()}</div>
    <div class="ankreuzen umbruch"><b>Beim Jonglieren war ich am Ende bei:</b><span><i></i> 1</span><span><i></i> 2</span><span><i></i> 3</span><span><i></i> 4</span><span class="klein" style="color:var(--leise)">Wer bei 3 aufhört, verpasst den Durchbruch.</span></div>
    <div class="plan" style="--k:${KAP[3].f}"><h3>${ic('ziel')} 3 Mein Trainingsplan</h3>
      <div class="satz"><span>Das will ich trainieren:</span><span class="l"></span><span class="bsp" style="font-size:8.5pt;color:var(--leise)">z. B. die 💪-Stärke von Seite ${S('ausweis')}</span></div>
      
      <div class="satz"><span>Mein erster kleiner Schritt diese Woche:</span><span class="l"></span></div>
      <div class="satz"><span>Wer kann mir zeigen, wie es geht?</span><span class="l"></span></div>
      <div class="satz"><span>Mein Weiter-Satz, wenn es schwer wird:</span><span class="l"></span></div>
      </div>
    <div style="flex:1"></div>
    ${check(['Ich kenne drei meiner Stärken.', 'Ich weiß, dass Können mit Üben wächst.', 'Ich habe einen Plan, wie ich eine Stärke trainiere.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Was ist dir im Leben wirklich wichtig? Freunde, Familie, Geld, Freiheit? Das sind deine Werte. Sie helfen dir, Entscheidungen zu treffen, auch schwere. In diesem Kapitel ersteigerst du deine Werte, triffst knifflige Entscheidungen, setzt dir ein Ziel und baust zum Schluss deinen eigenen Kompass.', [
    ['4.1', 'Die Werte-Auktion', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Werte-Diamant und Dilemma-Ecken', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.3', 'Zielwurf und mein Ziel-Ticket', meta(['uhr', '27 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
    ['4.4', 'Mein Kompass', meta(['uhr', '12 Min'], ['stift', 'zeichnen'])],
  ], 'Wohin will ich?', 'k4-kopf'));

  s.push(seite(4, `${merk('auktion')}
    ${ueb('4.1', 'Die Werte-Auktion', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Du bekommst <b>1000 Taler</b> in Scheinen. Damit ersteigerst du Dinge für dein Leben. Aber Achtung: Das Geld reicht nicht für alles. ${mat(M.taler, M.pakete)}</p>
    <div class="zwei" style="grid-template-columns:1fr 78mm;align-items:center">
      ${aktion('karten', 'So läuft die Auktion', ['Vorher planst du in der Spalte „Mein Plan“: Wie viel willst du für jedes Paket höchstens zahlen? Zusammen höchstens 1000.', 'Deine Lehrerin oder dein Lehrer versteigert ein Paket nach dem anderen. Geboten wird in 50er-Schritten.', 'Wer am meisten bietet, bezahlt mit seinen Scheinen und bekommt die Paket-Karte. Trag ein, wie viel du bezahlt hast.', 'Weg ist weg: Jedes Paket gibt es nur einmal.'])}
      ${sprecher(peep('k4-auktion', 44), '300 Taler für gute Freunde!', 24)}
    </div>
    <table class="auktion"><thead><tr><th></th><th>Paket</th><th>Mein Plan</th><th>Gekauft für</th></tr></thead><tbody>
      ${AUKTION.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td><span class="e">${e}</span> ${esc(t)}</td><td><i></i></td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('Mein Rest:', 'Taler', 20)}<span style="margin-left:auto"></span>${feld('Ich habe', 'Pakete ersteigert.', 12)}</div>
    ${wissen('Was du unbedingt haben wolltest, zeigt deine <b>Werte</b>: Dinge, die dir im Leben wichtig sind. Niemand hat genau dieselben Werte wie du. Und es gibt keine falschen.')}
  `));

  s.push(seite(4, `${merk('diamant')}
    ${ueb('4.2', 'Mein Werte-Diamant', meta(['uhr', '12 Min'], ['paar', 'zu zweit']))}
    ${aktion('karten', `Zu zweit mit den Wertekarten ${mat(M.werte)}`, ['Legt die 24 Wertekarten offen hin. Jeder sucht sich die neun aus, die ihm am wichtigsten sind.', 'Leg deine neun Karten als Diamant: oben der wichtigste Wert, unten der, der von den neun am wenigsten wichtig ist.', 'Dein Partner fragt: <b>„Warum liegt dieser Wert ganz oben?“</b> Dann tauscht ihr.', 'Schreib deine Werte in den Diamanten.'])}
    ${diamant()}
    ${ideen('Werte:', WERTE.map((x) => [x.e, x.w]))}
    ${ankreuzen('Habt ihr denselben Wert ganz oben?', ['ja', 'nein'])}
    ${wissen('Werte sind wie ein innerer Kompass. Sie zeigen dir die Richtung, gerade dann, wenn eine Entscheidung schwer ist. Werte können sich im Leben auch ändern.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k1-gruppe-b', 32), 'Bei mir liegt Familie ganz oben.', 14)}
      ${sprecher(peep('k2-wach', 32), 'Bei mir Freundschaft. Und Spaß gleich danach!', 14)}
    </div>
  `));

  // 4.2 Fassung 6: echte Dilemmas (bei jeder Wahl verliert man etwas) und Wechsel-Frage
  s.push(seite(4, `${merk('dilemma')}
    ${ueb('4.2', 'Dilemma-Ecken: Was würdest du tun?', meta(['uhr', '18 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <div class="zwei" style="grid-template-columns:1fr 36mm;align-items:center">
      ${aktion('raum', `So geht es ${mat(M.dilemma)}`, ['Lest eine Situation. In jeder Ecke hängt eine Antwort: A, B, C oder D (eigene Idee).', 'Erst still entscheiden. Dann geht jeder in seine Ecke.', 'Jede Ecke sagt einen Satz: Warum stehe ich hier?', 'Eure Lehrerin oder euer Lehrer stellt eine <b>Wechsel-Frage</b>. Wer jetzt anders denkt, wechselt die Ecke.'])}
      ${peep('k4-dilemma', 50)}
    </div>
    ${regel('Es gibt keine richtige Antwort. Bei jeder Wahl verliert man etwas. Spannend ist, was dir wichtiger ist.')}
    <div class="dilemmas">${DILEMMAS.map((d, i) => `<div class="dil"><div class="dil-t"><span class="n">${i + 1}</span><span><b class="kurz">${esc(d.kurz)}.</b> ${esc(d.t)}</span></div>
      <div class="dil-o">${d.o.map((o, j) => `<span><i></i><b>${'ABCD'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-u"><span class="lab">Mir war wichtiger:</span>${d.w.map(([e, w]) => `<span class="wchip"><span class="e">${e}</span>${esc(w)}</span>`).join('<span class="oder">oder</span>')}<span class="sp"></span><span class="lab">Wechsel-Frage:</span><span class="kr"><i></i> Ich bleibe.</span><span class="kr"><i></i> Ich wechsle.</span></div></div>`).join('')}</div>
  `));

  // 4.3 Fassung 6: Brücke vom Zielwurf zu echten Zielen
  s.push(seite(4, `${merk('zielwurf')}
    ${ueb('4.3', 'Das Zielwurf-Experiment', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Du weißt jetzt, was dir wichtig ist. Damit daraus etwas wird, brauchst du <b>Ziele</b>. Aber wie schwer soll ein Ziel sein? Das testet ihr mit einem Papierkorb und drei Papierbällen. ${mat(M.zielwurf)}</p>
    ${vorhersage('Welche Entfernung bringt die meisten Punkte?', ['nah', 'mittel', 'weit'])}
    <div style="height:24mm;flex:none">${zielbahnSvg()}</div>
    ${aktion('gruppe', 'So geht das Spiel', ['Vor jeder Runde wählst du deine Entfernung: 1 bis 5 Meter.', 'Du hast drei Würfe. Punkte = Meter mal Treffer.', 'Drei Runden. Wer hat am Ende die meisten Punkte?'])}
    <table class="ergebnis eng"><thead><tr><th></th><th>Meter</th><th>Treffer (von 3)</th><th>Punkte</th></tr></thead>
      <tbody>${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => `<tr><td class="r">${r}</td><td><i></i></td><td><i></i></td><td><i></i></td></tr>`).join('')}<tr><td class="r">Summe</td><td></td><td></td><td><i style="border-width:0.7mm"></i></td></tr></tbody></table>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    <div class="teil"><b>!</b> Vom Zielwurf zum Ziel: Ist das Ziel zu nah, mittel oder zu weit? Kreuz an.</div>
    <div class="zsort"><div class="kopf"><span>Malik sagt:</span><span>zu nah</span><span>mittel</span><span>zu weit</span></div>${ZIELE_SORTIEREN.map(([t]) => `<div><span>„${esc(t)}“</span><i></i><i></i><i></i></div>`).join('')}</div>
    ${wissen('Ein zu nahes Ziel bringt dich nicht weiter. Ein viel zu weites gibt man schnell auf. Ein <b>mittleres</b> Ziel spornt am meisten an: schwer, aber zu schaffen. Genau wie beim Zielwurf.')}
  `));

  // 4.3 Fassung 6: Ziel-Ticket (WOOP) mit viel Platz zum Schreiben und Abhaken
  s.push(seite(4, `${merk('ziel')}
    ${ueb('4.3', 'Mein Ziel-Ticket', meta(['uhr', '12 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <p class="lead">Such dir ein Ziel für die nächsten zwei Wochen. Mittelschwer, so wie beim Zielwurf. Am besten passt es zu einem deiner Werte.</p>
    <div class="ticket">
      <div class="tk-kopf"><b>🎫 Ziel-Ticket</b><span class="bis">gültig bis <i></i></span></div>
      <div class="tk-teil" style="--tk:#5a4fcf"><span class="tk-h"><span class="n">1</span><span class="e">🌟</span>Mein Ziel <small>Was will ich in zwei Wochen geschafft haben?</small></span>
        <div class="tk-l"></div><div class="tk-l"></div>
        ${ideen('Ideen:', ZIEL_IDEEN).replace('class="ideen"', 'class="ideen klein"')}
        <div class="tk-wert"><span>Dazu passt mein Wert:</span><span class="l"></span></div></div>
      <div class="tk-trenn"></div>
      <div class="tk-drei">
        <div class="tk-teil" style="--tk:#0e8a73"><span class="tk-h"><span class="n">2</span><span class="e">🏁</span>Das Beste daran</span><p>Augen zu: Du hast es geschafft. Wie fühlt sich das an? Kreis ein.</p><div class="gesichter"><span>😄</span><span>😌</span><span>💪</span><span>🥳</span><span>😎</span></div><div class="tk-l"></div></div>
        <div class="tk-teil" style="--tk:#e08a0b"><span class="tk-h"><span class="n">3</span><span class="e">🧱</span>Mein Hindernis</span><p>Was könnte mich stoppen?</p>${tickliste(HINDERNISSE, 1)}<div class="tk-l"></div></div>
        <div class="tk-teil" style="--tk:#d4446c"><span class="tk-h"><span class="n">4</span><span class="e">🔁</span>Mein Plan</span><p>Was mache ich, wenn das Hindernis kommt?</p>
          <div class="tk-wd"><span>Wenn</span><span class="l"></span></div><div class="tk-l"></div><div class="tk-wd"><span>dann</span><span class="l"></span></div><div class="tk-l"></div></div>
      </div>
      <div class="tk-trenn"></div>
      <div class="tk-teil"><span class="tk-h" style="--tk:#1f2b4d">${ic('stift')} Hake jeden Tag ab, an dem du etwas dafür getan hast.</span><div class="tage">${Array.from({ length: 14 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>
      <div class="tk-unter"><div class="satz"><span>Unterschrift</span><span class="l"></span></div><div class="satz"><span>Zeuge oder Zeugin</span><span class="l"></span></div></div>
    </div>
    ${ankreuzen('In zwei Wochen:', ['geschafft', 'zum Teil', 'noch nicht, neuer Plan'])}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Mein Kompass', meta(['uhr', '12 Min'], ['stift', 'zeichnen'], ['allein', 'allein']))}
    <p class="lead">Zum Schluss baust du deinen eigenen Kompass. Jede Spitze zeigt auf ein Kapitel dieses Hefts. Schreib in jedes Feld ein Wort und mal ein kleines Bild dazu.</p>
    ${kompassGross()}
    ${check(['Ich weiß, welche Werte mir wichtig sind.', 'Ich habe ein Ziel mit einem Plan.', 'Ich habe meinen eigenen Kompass gebaut.'])}
  `));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.lk-gross { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; flex: 1; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.lk-gross > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 7mm 7mm; display: flex; flex-direction: column; gap: 3.2mm; }
.lk-gross h2 { font-size: 17pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.lk-gross .z { display: flex; align-items: flex-end; gap: 2mm; font-size: 11pt; white-space: nowrap; }
.lk-gross .z .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 8mm; }
.lk-gross .kr { display: flex; flex-wrap: wrap; gap: 1.5mm 5mm; font-size: 10.5pt; } .lk-gross .kr b { flex-basis: 100%; } .lk-gross .kr span { display: inline-flex; gap: 1.5mm; align-items: center; white-space: nowrap; }
.lk-gross .kr i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.lk-gross .nrn { display: flex; gap: 3mm; align-items: center; font-size: 11pt; } .lk-gross .nrn i { width: 13mm; height: 10mm; border: 0.5mm solid var(--k); border-radius: 2mm; display: inline-block; }
.lk-gross .leise { font-size: 8.5pt; color: var(--leise); margin-top: auto; }
.wnetz { flex: 1; display: grid; place-items: center; }
.wnetz-raster { position: relative; width: 180mm; height: 135mm; }
.wfl { position: absolute; width: 45mm; height: 45mm; border: 0.5mm solid var(--k); background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5mm; text-align: center; padding: 3mm; }
.wfl .zahl { position: absolute; top: 2mm; left: 2.5mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.wfl .e { font-family: 'Noto Color Emoji'; font-size: 26pt; line-height: 1; }
.wfl b { font: 700 12pt 'Bricolage'; color: var(--k); }
.wfl small { font-size: 7.5pt; color: var(--leise); line-height: 1.2; }
.lasche { position: absolute; background: #eef1f6; border: 0.3mm dashed #8f9a94; }
.taler { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(5, 1fr); flex: 1; gap: 0; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.schein { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 3.5mm; display: flex; }
.schein > div { flex: 1; border-radius: 3mm; border: 0.8mm solid var(--sf); background: linear-gradient(135deg, var(--sz) 0%, #fff 60%, var(--sz) 100%); display: grid; grid-template-columns: 30mm 1fr 18mm; align-items: center; padding: 2mm 3mm; position: relative; overflow: hidden; }
.schein .wert { font: 700 30pt/1 'Bricolage'; color: var(--sf); }
.schein .mitte2 { display: grid; gap: .5mm; text-align: center; }
.schein .mitte2 b { font: 700 11pt 'Bricolage'; letter-spacing: .14em; color: var(--sf); }
.schein .mitte2 span { font-size: 7.5pt; color: var(--leise); }
.schein .rose { width: 17mm; height: 17mm; background: var(--sf); border-radius: 50%; padding: .8mm; }
.schein .ecke2 { position: absolute; right: 3mm; top: 1.6mm; font: 700 8pt 'Bricolage'; color: var(--sf); }
.paket-raster { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); flex: 1; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.paket { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 5mm 6mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2.5mm; position: relative; }
.paket .band { position: absolute; top: 3.5mm; left: 4mm; right: 4mm; display: flex; justify-content: space-between; font: 700 7.5pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; background: #fbe3ea; color: #b23157; padding: 1.2mm 2.2mm; border-radius: 1.5mm; }
.paket .e { font-family: 'Noto Color Emoji'; font-size: 34pt; line-height: 1.1; margin-top: 4mm; }
.paket .w { font: 700 15pt/1.15 'Bricolage'; }
.paket .wert2 { font-size: 9pt; color: var(--leise); }
.paket .kauf { align-self: stretch; display: grid; gap: 1.6mm; margin-top: 1mm; font-size: 9pt; text-align: left; }
.paket .kauf span { display: flex; gap: 1.5mm; align-items: flex-end; white-space: nowrap; } .paket .kauf i { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 5mm; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 8mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 70pt; line-height: 1; }
.schild2 h1 { font-size: 40pt; }
.schild2 .buchst { font: 700 120pt/1 'Bricolage'; }
.schild2 p { font-size: 15pt; max-width: 160mm; }
.matte-gross { flex: 1; display: flex; justify-content: center; align-items: center; min-height: 0; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  // M1 Lernkarten (4 pro Blatt)
  const lernkarte = `<div><h2>${ic('karten')} Meine Lernkarte</h2>
    <div class="z"><span>Name</span><span class="l"></span></div>
    <div class="kr"><b style="font-size:10.5pt">Lärm stört mich:</b><span><i></i> sehr</span><span><i></i> ein bisschen</span><span><i></i> gar nicht</span></div>
    <div class="nrn"><span>Das hilft mir beim Lernen: Nummer</span><i></i><i></i><i></i></div>
    <div class="z"><span>Das möchte ich noch sagen:</span><span class="l"></span></div><div class="z"><span class="l"></span></div>
    <span class="leise">Nur für deine Lehrerin oder deinen Lehrer. Die Nummern stehen im Heft auf Seite ${S('lernkarte')}.</span></div>`;
  b.push(mseite(...k('lernkarte'), `<div class="lk-gross">${lernkarte.repeat(4)}</div>`));
  // M2 Placemat
  b.push(mseite(...k('placemat'), `<p style="text-align:center;font:700 17pt Bricolage;color:#0e8a73">Was braucht ein Mensch in unserem Alter, damit es ihm gut geht?</p><div class="matte-gross"><div style="width:184mm;height:184mm">${placematSvg(true)}</div></div>`));
  // M3 Energieräuber, M4 Matte
  b.push(mraster(...k('raeuber'), ENERGIERAEUBER.map(([e, w]) => karte('Energieräuber', '#b23157', '#fbe3ea', 'Übung 2.2', { e, w }))));
  b.push(mseite(...k('matte'), `<div class="matte-gross"><div style="width:186mm;height:186mm">${einflussSvg(true)}</div></div>`));
  // M5 Gefühle-Würfel (Würfelnetz)
  const F = 45, lagen = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
  const flaechen = WUERFEL.map(([e, t, x], i) => { const [c, r] = lagen[i]; return `<div class="wfl" style="left:${c * F}mm;top:${r * F}mm"><span class="zahl">${i + 1}</span><span class="e">${e}</span><b>${t}</b><small>${x}</small></div>`; }).join('');
  const L = 9; // Klebelaschen
  const laschen = [[F, -L, F, L, 'oben'], [F - L, 0, L, F, 'links'], [2 * F, 0, L, F, 'rechts'], [F - L, 2 * F, L, F, 'links'], [2 * F, 2 * F, L, F, 'rechts'], [F, 3 * F, F, L, 'unten'], [4 * F, F, L, F, 'rechts']]
    .map(([x, y, w, h]) => `<div class="lasche" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm"></div>`).join('');
  b.push(mseite(...k('wuerfel'), `<p style="font-size:10pt;color:var(--leise)">Ausschneiden, an den Linien falten, die grauen Laschen einkleben. Ohne Bastelzeit: ein normaler Würfel, die Zahl zeigt die Art (Heft Seite ${S('wuerfel')}).</p><div class="wnetz"><div class="wnetz-raster">${laschen}${flaechen}</div></div>`));
  // M6 Gefühlskarten, M7 Bedürfniskarten
  const angenehm = (f) => f === 'gelb' || f === 'gruen';
  const gef = GEFUEHLE.map((g) => karte('Gefühl', angenehm(g.f) ? '#a35f00' : '#3d4f7a', angenehm(g.f) ? '#fdf0d8' : '#e3e8f3', angenehm(g.f) ? 'angenehm' : 'unangenehm', g));
  b.push(mraster(MI.gefuehle.kap, MI.gefuehle.code, MI.gefuehle.titel + ' 1/2', minfo('gefuehle'), gef.slice(0, 12)));
  b.push(mraster(MI.gefuehle.kap, MI.gefuehle.code, MI.gefuehle.titel + ' 2/2', minfo('gefuehle'), gef.slice(12)));
  const bed = BEDUERFNISSE.map((x) => { const f = FAMILIEN[x.fam]; return karte('Bedürfnis', f.farbe, f.zart, f.t, x); });
  b.push(mraster(MI.beduerfnisse.kap, MI.beduerfnisse.code, MI.beduerfnisse.titel + ' 1/2', minfo('beduerfnisse'), bed.slice(0, 12)));
  b.push(mraster(MI.beduerfnisse.kap, MI.beduerfnisse.code, MI.beduerfnisse.titel + ' 2/2', minfo('beduerfnisse'), bed.slice(12).concat(Array(Math.max(0, 24 - bed.length)).fill(leerkarte('Bedürfnis', '#1f2b4d', '#eef1f6')))));
  // M8 Verhaltenskarten, M9 Eisberg-Matte
  b.push(mraster(...k('verhalten'), VERHALTEN.map(([e, w]) => karte('Verhalten', '#1f5f86', '#e3f1f8', 'Eisberg', { e, w }, 'text'))));
  b.push(mseite(...k('eisberg'), `<div class="matte-gross"><div style="width:186mm;height:236mm;display:flex;flex-direction:column;gap:4mm"><div style="flex:1">${eisbergSvg(true).replace('viewBox="0 0 184 92"', 'viewBox="0 0 184 92" preserveAspectRatio="none"')}</div><p style="font-size:10pt;color:var(--leise);text-align:center">Oben die Verhaltenskarte, im Wasser die Gefühlskarte, ganz unten die Bedürfniskarte.</p></div></div>`));
  // M10 Fünf Ecken: zwei Schilder pro Seite
  const fams = Object.values(FAMILIEN);
  const schild = (f) => `<div style="background:${f.zart}"><span class="e">${f.e}</span><h1 style="color:${f.farbe}">${esc(f.t)}</h1><p>${esc(f.bsp)}</p></div>`;
  for (let i = 0; i < fams.length; i += 2) b.push(mseite(MI.ecken.kap, MI.ecken.code, MI.ecken.titel + ` ${i / 2 + 1}/3`, minfo('ecken'), `<div class="schild2">${fams.slice(i, i + 2).map(schild).join('')}</div>`));
  // M11 Stärkenkarten
  const or = ['#a35f00', '#fdf0d8'];
  const st = STAERKEN.map((x) => karte('Stärke', or[0], or[1], 'Übung 3.2', x));
  b.push(mraster(MI.staerken.kap, MI.staerken.code, MI.staerken.titel + ' 1/2', minfo('staerken'), st.slice(0, 12)));
  b.push(mraster(MI.staerken.kap, MI.staerken.code, MI.staerken.titel + ' 2/2', minfo('staerken'), st.slice(12)));
  // M12 Rollenkarten (zwei Teams)
  const rolle = ([e, w, s2]) => karte('Rolle', or[0], or[1], 'Turm-Challenge', { e, w, s: s2 });
  b.push(mraster(...k('rollen'), [...TURM_ROLLEN.map(rolle), ...TURM_ROLLEN.map(rolle), leerkarte('Rolle', or[0], or[1], 'eigene Rolle'), ...TURM_ROLLEN.map(rolle).slice(0, 3)]));
  // M13 Taler: 1000 pro Blatt (2 × 200, 4 × 100, 4 × 50)
  const farbe = { 200: ['#5a4fcf', '#eceafc'], 100: ['#0e8a73', '#dcf2ec'], 50: ['#e08a0b', '#fdf0d8'] };
  const schein = (w) => `<div class="schein" style="--sf:${farbe[w][0]};--sz:${farbe[w][1]}"><div><span class="wert">${w}</span><span class="mitte2"><b>KOMPASS-TALER</b><span>Werte-Auktion · Kompass #01</span></span><span class="rose">${kompassRose()}</span><span class="ecke2">${w}</span></div></div>`;
  b.push(mseite(...k('taler'), `<div class="taler">${[200, 200, 100, 100, 100, 100, 50, 50, 50, 50].map(schein).join('')}</div>`));
  // M14 Paket-Karten (6 pro Seite)
  const paket = ([e, t, w], i) => `<div class="paket"><span class="band"><span>Paket ${i + 1}</span><span>Werte-Auktion</span></span><span class="e">${e}</span><span class="w">${esc(t)}</span><span class="wert2">Wert: ${esc(w)}</span><span class="kauf"><span>Ersteigert von <i></i></span><span>für <i></i> Taler</span></span></div>`;
  b.push(mseite(MI.pakete.kap, MI.pakete.code, MI.pakete.titel + ' 1/2', minfo('pakete'), `<div class="paket-raster">${AUKTION.slice(0, 6).map((p, i) => paket(p, i)).join('')}</div>`));
  b.push(mseite(MI.pakete.kap, MI.pakete.code, MI.pakete.titel + ' 2/2', minfo('pakete'), `<div class="paket-raster">${AUKTION.slice(6).map((p, i) => paket(p, i + 6)).join('')}</div>`));
  // M15 Wertekarten
  const pk = ['#b23157', '#fbe3ea'];
  const we = WERTE.map((x) => karte('Wert', pk[0], pk[1], 'Übung 4.2', x));
  b.push(mraster(MI.werte.kap, MI.werte.code, MI.werte.titel + ' 1/2', minfo('werte'), we.slice(0, 12)));
  b.push(mraster(MI.werte.kap, MI.werte.code, MI.werte.titel + ' 2/2', minfo('werte'), we.slice(12)));
  // M16 Dilemma-Ecken A–D (zwei pro Seite)
  const ecke = (x) => `<div style="background:#fbe3ea"><span class="buchst" style="color:#b23157">${x}</span><p>${x === 'D' ? 'Ich habe eine andere Idee.' : 'Ecke ' + x}</p></div>`;
  b.push(mseite(MI.dilemma.kap, MI.dilemma.code, MI.dilemma.titel + ' 1/2', minfo('dilemma'), `<div class="schild2">${ecke('A')}${ecke('B')}</div>`));
  b.push(mseite(MI.dilemma.kap, MI.dilemma.code, MI.dilemma.titel + ' 2/2', minfo('dilemma'), `<div class="schild2">${ecke('C')}${ecke('D')}</div>`));
  // M17 Zielwurf
  b.push(mseite(...k('zielwurf'), `<div class="mfrei">${[1, 2, 3, 4, 5].map((m) => `<div class="streifen"><b>${m} m</b><span>${m} Punkt${m > 1 ? 'e' : ''} pro Treffer</span></div>`).join('')}</div>`));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '01', thema: 'Ich', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
table.l-druck { width: 100%; border-collapse: collapse; font-size: 8.8pt; }
.l-druck td { border-bottom: 0.3mm solid var(--linie); padding: .9mm 1.4mm; vertical-align: top; }
.l-druck td:first-child { width: 10mm; } .l-druck td:nth-child(3) { width: 12mm; color: var(--leise); } .l-druck td:last-child { color: var(--leise); }
.wechsel li { margin: .6mm 0; } .wechsel i { color: var(--k); }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  // Seite 1: Überblick, Druckliste, Regeln
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #01 · Lehrerheft · Fassung 7</span><h1>Ich · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Wer bin ich?</b>Dies oder das? · Identitätsmolekül · Großer Wind · Gemeinsamkeiten-Blume · eher laut, eher leise? · Wohlfühlort · Experiment Ruhe oder Lärm · Lernkarte</div>
      <div style="${kv(2)}"><b>2 · Was brauche ich?</b>Placemat · Energiekurve und Energieräuber · Gefühle-Würfel · Gefühl und Bedürfnis · Eisberg · Fünf Ecken · Bedürfnis-Kompass</div>
      <div style="${kv(3)}"><b>3 · Was kann ich?</b>Geheimtalent · Stärken-Markt und Stärken-Geschenke · Stärken-Ausweis · Turm-Challenge in zwei Runden · Jonglier-Experiment · Lernkurve und Trainingsplan</div>
      <div style="${kv(4)}"><b>4 · Was ist mir wichtig?</b>Werte-Auktion mit Talern · Werte-Diamant · Dilemma-Ecken mit Wechsel-Frage · Zielwurf und Ziele zuordnen · Ziel-Ticket · Mein Kompass</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Alles ist freiwillig. „Möchte ich nicht sagen“ ist immer eine gute Antwort.', 'Die Hefte werden nicht eingesammelt und nicht bewertet.', 'Erzählt jemand etwas Belastendes: ruhig zuhören, nichts versprechen, nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Spielen Sie mit, wo jemand fehlt: Großer Wind, Gemeinsamkeiten-Blume, Fünf Ecken, Zielwurf.', 'Bei Partnerübungen bildet eine Person mit Ihnen ein Paar.', 'Bei der Turm-Challenge bauen alle in einem Team. Sie messen.'])}
    </div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('lernkarte')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen entdecken, wie sie ticken und zu welchen Gruppen sie gehören, finden heraus, ob sie eher laut oder eher leise sind, und testen still, ob Lärm sie beim Lernen stört. Danach wissen Sie durch die Lernkarten, was jedem hilft.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stuhlkreis: ein Stuhl weniger als Spieler', 'Kreppband: eine Linie auf dem Boden (ca. 5 m)', 'Timer mit Sekunden; Lautsprecher mit Stimmengewirr (Kantine, Pausenhof) oder ein Text zum lauten Vorlesen', 'Ihr eigenes Identitätsmolekül als Beispiel'])}${lbox('Drucken', [`${mc('lernkarte')} Lernkarten: eine pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite vorlesen. Drei Regeln an die Tafel: Du entscheidest, was du erzählst. Wir lachen über Witze, nicht über Menschen. Was hier erzählt wird, bleibt im Raum.`, 'S. 2'],
      ['3–15', `<b>1.1 Dies oder das?</b> 3 Min einkreisen, dann Partner-Raten, tauschen. ${lsag('Wo lag dein Partner daneben? Andere sehen nicht alles von uns.')}`, 'S. 3'],
      ['15–27', `<b>1.2 Identitätsmolekül.</b> Ihr eigenes Molekül zeigen (1 Min), dann zeichnet jeder seins.`, `S. ${S('molekuel')}`],
      ['27–37', `<b>Der große Wind.</b> Sie beginnen in der Mitte. 6–8 Runden, aufhören, solange es Spaß macht. ${lsag('Nur Sätze über dich selbst. Nichts, was jemanden bloßstellt.')}`, `S. ${S('molekuel') + 1}`],
      ['37–47', `<b>Gemeinsamkeiten-Blume.</b> Eine Blume pro Gruppe, zu dritt spielen Sie mit. 8 Min fragen, dann Punkte zählen. Zu einfache Gemeinsamkeiten zählen nicht. ${lsag('Was hat euch überrascht?')}`, `S. ${S('molekuel') + 2}`],
      ['47–62', `<b>1.3 Eher laut, eher leise?</b> Aufstellung (6 Min), Selbsttest (6 Min), Ergebnis lesen (3 Min). ${lsag('Leise ist nicht schüchtern, laut ist nicht nervig. Der Test zeigt nur eine Richtung.')}`, `S. ${S('wohlfuehl') - 1}–${S('wohlfuehl')}`],
      ['62–74', `<b>Reise an den Wohlfühlort.</b> Langsam vorlesen (Lehrerheft S. 6), danach zeichnen alle still.`, `S. ${S('wohlfuehl')}`],
      ['74–86', `<b>1.4 Experiment Ruhe oder Lärm.</b> Vorhersage, Runde 1 still (1 Min), Runde 2 mit Stimmengewirr (1 Min). Jeder misst nur für sich. ${lsag('In Runde 2 hattet ihr schon Übung. Wer trotzdem in Ruhe mehr hatte, den stört Lärm wirklich.')}`, `S. ${S('experiment')}`],
      ['86–96', `<b>Lernkarte.</b> Ergebnis ankreuzen, drei Hilfen wählen, Lernkarte ${mc('lernkarte')} ausfüllen und abgeben. Sie lesen ohne Namen vor, welche Nummern mehrmals vorkommen. Die Gruppe wählt eine oder zwei als Abmachung.`, `S. ${S('lernkarte')}`],
      ['96–100', `<b>Kapitel-Check.</b> Gesichter einkreisen. Niemand muss etwas sagen.`, `S. ${S('lernkarte')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Großer Wind oder Blume, nicht beides. Den Wohlfühlort zu Hause fertig zeichnen. Beim Experiment reichen 45 Sekunden pro Runde.')}${lbox('Darauf achten', 'Beim großen Wind Sätze stoppen, die jemanden bloßstellen. Ergebnisse des Experiments werden nicht verglichen. Wer Lärm schlecht verträgt, darf sich die Ohren zuhalten. Die Lernkarten bewahren Sie auf: Sie zeigen, was jedem hilft.', 'warn')}</div>`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('placemat') - 1}–${S('ecken')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen lernen fünf Familien von Bedürfnissen kennen, finden Kraftquellen und Energieräuber, verbinden Gefühle mit Bedürfnissen und entdecken: Hinter einem Verhalten steckt oft ein Bedürfnis. Am Ende sagen sie in einem Satz, was sie brauchen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Tafel: fünf Spalten Körper, Sicherheit, Miteinander, Ich selbst, Freude', 'Kreppband: Linie im Raum', 'ein normaler Würfel (oder der gebastelte)', 'grüne und rote Stifte'])}${lbox('Drucken', [`${mc('placemat')} Placemat A3 · ${mc('raeuber')} Karten + ${mc('matte')} Matte A3`, `${mc('wuerfel')} Würfel · ${mc('gefuehle')} Gefühlskarten · ${mc('beduerfnisse')} Bedürfniskarten`, `${mc('verhalten')} Verhaltenskarten + ${mc('eisberg')} Eisberg-Matte A3 · ${mc('ecken')} Schilder`])}</div>
    ${lablauf([
      ['0–15', `<b>2.1 Placemat.</b> 3 Min still schreiben, 3 Min reihum vorlesen, 4 Min Top 5. Sie sammeln an der Tafel in den fünf Spalten. ${lsag('Alle Menschen brauchen dasselbe. Verschieden ist, wie wir es bekommen.')}`, `S. ${S('placemat')}`],
      ['15–35', `<b>2.2 Energie.</b> Kurve von gestern (5), Bilder ausmalen (6), Energie-Barometer im Raum (9): Sie nennen 6–8 Dinge, alle stellen sich auf. ${lsag('Zocken kann dem einen Kraft geben und den anderen leer machen.')}`, `S. ${S('placemat') + 1}`],
      ['35–50', `<b>Energieräuber.</b> Paare oder Dreier sortieren die Karten auf der Matte (8), dann allein: zwei eigene Räuber, ein Trick, Kraftquelle.`, `S. ${S('raeuber')}`],
      ['50–60', `<b>2.3 Gefühle-Würfel.</b> Karte ziehen, würfeln, auf diese Art zeigen, die anderen raten das genaue Wort. Sie machen die erste Runde vor.`, `S. ${S('wuerfel')}`],
      ['60–70', `<b>Gefühl und Bedürfnis.</b> Zu zweit Zahl und Buchstabe wählen, dann vergleichen. ${lsag('Es gibt nicht nur eine richtige Antwort.')}`, `S. ${S('wuerfel')}`],
      ['70–85', `<b>Eisberg.</b> Sie legen den ersten Eisberg vor (Noah). Dann legt die Gruppe 3–4 Karten. Danach füllt jeder „Mein Eisberg“ aus und schreibt seinen Satz: „Ich brauche gerade …“`, `S. ${S('eisberg')}`],
      ['85–97', `<b>2.4 Fünf Ecken und Kompass.</b> Jemand liest die Situationen vor, alle gehen in eine Ecke. Danach füllt jeder still seinen Kompass aus.`, `S. ${S('ecken')}`],
      ['97–100', `<b>Kapitel-Check.</b>`, `S. ${S('ecken')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Energieräuber in die nächste Stunde schieben. Beim Eisberg zwei Karten statt vier.')}${lbox('Darauf achten', 'Der Bedürfnis-Kompass ist nur für den Jugendlichen. Fehlt bei jemandem viel (Sicherheit, Miteinander): nach der Stunde allein ansprechen. Verhaltenskarten nie auf jemanden in der Gruppe beziehen.', 'warn')}</div>
    ${lbox('Eisberg: mögliche Bedürfnisse (es gibt immer mehrere)', `<span class="l-spalten" style="display:block">${VERHALTEN.map(([, t, l]) => `${esc(t)} <i>→ ${esc(l)}</i>`).join('<br>')}</span>`, 'leise')}`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('staerken') - 2}–${S('jonglieren') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen entdecken Talente und Charakterstärken bei sich und bei anderen, zeigen im Team, was sie können, und erleben, dass Können mit Üben wächst. Am Ende hat jeder einen Trainingsplan für eine Stärke.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['kleine Zettel für das Geheimtalent; Ihr eigenes Geheimtalent', 'Turm pro Team: 20 Blatt Papier, 1 m Klebeband, 1 Schere; ein Maßband', 'Jonglieren: 2 Blatt Altpapier pro Person, Timer'])}${lbox('Drucken', [`${mc('staerken')} Stärkenkarten: ein Satz pro Gruppe`, `${mc('rollen')} Rollenkarten: ein Bogen für zwei Teams`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Sie verraten ein eigenes Geheimtalent.`, `S. ${S('staerken') - 2}`],
      ['3–15', `<b>3.1 Geheimtalent.</b> Zettel ohne Namen, Sie lesen vor, die Gruppe tippt.`, `S. ${S('staerken') - 1}`],
      ['15–35', `<b>3.2 Stärken-Markt (8) und Stärken-Geschenke (12).</b> Vorher erklären Sie die schwierigen Stärken: Bescheidenheit, Selbstkontrolle, Sinn für Schönes, Halt im Glauben. ${lsag('Ein Geschenk muss stimmen. Sag, wo du die Stärke gesehen hast.')}`, `S. ${S('staerken')}`],
      ['35–47', `<b>Stärken-Ausweis</b> (5), dann Reise zu einem Erfolg vorlesen (Lehrerheft S. 7) und Comic zeichnen.`, `S. ${S('ausweis')}`],
      ['47–72', `<b>3.3 Turm-Challenge.</b> Rollen (2), Runde 1 (1 + 8), Boxenstopp (2), Runde 2 (8), messen, Spielbericht (4). Zu dritt bauen alle in einem Team. ${lsag('Was habt ihr im Boxenstopp geändert, und hat es geholfen?')}`, `S. ${S('turm')}`],
      ['72–87', `<b>3.4 Jonglier-Experiment.</b> Vorhersage, Runde 1 (30 s), 2 Min üben mit Tipp 1, Runde 2, 2 Min üben mit Tipp 2, Runde 3, Säulen malen. ${lsag('Wer hat sich verbessert? Was hat geholfen? Genau das hilft bei jeder Stärke.')}`, `S. ${S('jonglieren')}`],
      ['87–97', `<b>Lernkurve und Trainingsplan.</b> Sätze verbinden, Punkt auf der Lernkurve, Plan für die 💪-Stärke vom Ausweis.`, `S. ${S('jonglieren') + 1}`],
      ['97–100', `<b>Kapitel-Check.</b> Runde 4 Jonglieren kommt am Anfang der nächsten Stunde.`, `S. ${S('jonglieren') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Comic zu Hause zeichnen. Turm nur eine Runde (10 Min); den Boxenstopp dann als Gespräch: Was würdet ihr nächstes Mal anders machen?')}${lbox('Darauf achten', 'Jeder muss bei den Stärken-Geschenken etwas bekommen: helfen Sie mit einer eigenen Beobachtung. Beim Jonglieren werden fast alle besser, aber nicht gleich schnell. Wer heute nicht besser wird, hat oft nach einer Nacht Schlaf einen Sprung (Runde 4).', 'warn')}</div>`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('auktion') - 1}–${S('ziel') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen finden heraus, welche Werte ihnen wichtig sind, prüfen sie an echten Dilemmas, setzen sich ein mittelschweres Ziel mit Wenn-dann-Plan und fassen das Heft in ihrem Kompass zusammen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Papierbälle für Runde 4 Jonglieren', 'ein Lineal als Auktionshammer', 'Papierkorb, 3 Papierbälle, Maßband'])}${lbox('Drucken', [`${mc('taler')} Taler: ein Blatt pro Person · ${mc('pakete')} Paket-Karten`, `${mc('werte')} Wertekarten: ein Satz pro Paar`, `${mc('dilemma')} Schilder A–D · ${mc('zielwurf')} Markierungen`])}</div>
    ${lablauf([
      ['0–5', `<b>Runde 4 Jonglieren</b> (30 s, ohne Üben) und eintragen. Dann Kapitelseite.`, `S. ${S('jonglieren')}`],
      ['5–30', `<b>4.1 Werte-Auktion.</b> Planen (4), versteigern (15): Startgebot 50, Zuschlag mit dem Lineal, bezahlt wird mit Scheinen, die Paket-Karte geht an den Käufer. Auswertung (4). ${lsag('Welches Paket war am teuersten? Wofür hat niemand geboten?')}`, `S. ${S('auktion')}`],
      ['30–42', `<b>4.2 Werte-Diamant</b> zu zweit.`, `S. ${S('diamant')}`],
      ['42–60', `<b>Dilemma-Ecken.</b> 3–4 Dilemmas. Wenn alle stehen und jede Ecke einen Satz gesagt hat, lesen Sie die Wechsel-Frage vor (unten). ${lsag('Bei jeder Wahl verliert man etwas. Was wiegt für dich schwerer?')}`, `S. ${S('dilemma')}`],
      ['60–72', `<b>4.3 Zielwurf</b> (3 Runden), dann Ziele zuordnen. ${lsag('Welches Ziel wäre für dich mittel?')}`, `S. ${S('zielwurf')}`],
      ['72–85', `<b>Ziel-Ticket.</b> Zeigen Sie ein eigenes Ziel-Ticket. Bei Schritt 2 sind 30 Sekunden die Augen zu. Ein Partner unterschreibt als Zeuge.`, `S. ${S('ziel')}`],
      ['85–97', `<b>4.4 Mein Kompass.</b> Kurz zurückblättern, dann still gestalten.`, `S. ${S('ziel') + 1}`],
      ['97–100', `<b>Kapitel-Check.</b> Termin für den Ziel-Check in zwei Wochen an die Tafel.`, `S. ${S('ziel') + 1}`],
    ])}
    ${lbox('Wechsel-Fragen (nur Sie lesen sie vor)', `<ol class="l-liste wechsel">${DILEMMAS.map((d) => `<li><b>${esc(d.kurz)}:</b> <i>${esc(d.wechsel)}</i></li>`).join('')}</ol><p><b>Weitere Dilemmas:</b> ${DILEMMAS_EXTRA.map(([t, w]) => `${esc(t)} <i>${esc(w)}</i>`).join(' · ')}</p>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Den Werte-Diamanten weglassen; die Auktion zeigt die Werte schon. Den Kompass zu Hause gestalten.')}${lbox('Darauf achten', 'Werte aus Familie, Kultur und Glauben werden nicht bewertet. Dilemmas weglassen, die an einen echten Vorfall erinnern. Die Ziele sind privat.', 'warn')}</div>`));

  // Zum Vorlesen
  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Mein Wohlfühlort</h1><span class="unter">Kapitel 1 · Übung 1.3 · Heft S. ${S('wohlfuehl')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${WOHLFUEHLORT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>`));
  p.push(lseite(3, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Ein Moment, in dem ich etwas geschafft habe</h1><span class="unter">Kapitel 3 · Übung 3.2 · Heft S. ${S('ausweis')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${ERFOLGSREISE.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${IPAD_BOX}
    ${lbox('Hintergrund', 'Dies oder das: Johari-Fenster (Luft, Ingham). Identitätsmolekül: Anti-Bias-Ansatz (Derman-Sparks). Eher laut, eher leise: Extraversion im Big-Five-Modell, als Tendenz. Ruhe oder Lärm: Hintergrundsprache stört Lesen und Merken (Klatte, Bergström, Lachmann 2013). Fünf Familien: Selbstbestimmungstheorie (Deci, Ryan) mit Körper, Sicherheit, Freude. Eisberg und Gefühl → Bedürfnis: Gewaltfreie Kommunikation (Rosenberg). Stärken: VIA-Klassifikation (Peterson, Seligman 2004). Turm: Marshmallow Challenge (Skillman, Wujec). „Noch nicht“: Growth Mindset (Dweck); Schlaf festigt Gelerntes. Werte-Auktion: Werteklärung (Raths, Harmin, Simon). Dilemmas: Kohlberg, Lind. Zielwurf: Leistungsmotivation (McClelland, Atkinson). Ziel-Ticket: WOOP (Oettingen), Wenn-dann-Pläne (Gollwitzer).', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-01-Ich-Heft', 'Kompass #01 Ich · Heft', HEFT_CSS + ICH_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-01-Ich-Lehrerheft', 'Kompass #01 Ich · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-01-Ich-Material', 'Kompass #01 Ich · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '01-ich' });
