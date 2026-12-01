// KOMPASS #04 „Gedanken“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md).
//   1 Was denke ich? · 2 Gedanke, Gefühl, Handlung · 3 Gedanken prüfen · 4 Mein innerer Trainer
//   node tools/kompass/gedanken.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-gedanken.json');
const KAP = kapitel({
  1: ['Was denke ich?', 'Gedanken bemerken'],
  2: ['Gedanke, Gefühl, Handlung', 'Wie Gedanken wirken'],
  3: ['Gedanken prüfen', 'Fakten statt Fallen'],
  4: ['Mein innerer Trainer', 'Freundlich mit mir reden'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '04', thema: 'Gedanken', KAP, peep });

// ---------------------------------------------------------------- Inhalte
const ZEITEN = [['⏪', 'Vergangenheit'], ['▶️', 'Jetzt'], ['⏩', 'Zukunft']];
const DENKFALLEN = [
  ['⚫', 'Schwarz-Weiß', 'Alles oder nichts.'], ['🔮', 'Wahrsagen', 'Ich weiß schon, dass es schiefgeht.'], ['🧠', 'Gedankenlesen', 'Ich weiß, was die anderen denken.'],
  ['🌋', 'Katastrophe', 'Aus einer Mücke wird ein Elefant.'], ['♾️', 'Immer und nie', 'Das ist immer so. Das klappt nie.'], ['👎', 'Schlechtmachen', 'Ich bin dumm. Ich bin ein Versager.'],
];
const FALLEN_SAETZE = ['Alle lachen bestimmt über mich.', 'Ich habe eine schlechte Note. Jetzt schaffe ich nie einen Abschluss.', 'Ich verliere immer.', 'Der Test wird sicher schlecht.', 'Ich bin so dumm.', 'Wenn ich nicht Erster werde, bin ich schlecht.', 'Sie hat nicht zurückgeschrieben. Sie ist sauer auf mich.', 'Niemand mag mich.'];
const FALLEN_LOESUNG = ['Gedankenlesen', 'Katastrophe', 'Immer und nie', 'Wahrsagen', 'Schlechtmachen', 'Schwarz-Weiß', 'Gedankenlesen', 'Immer und nie'];

const THEATER = [
  ['k2-a', 'Die mag mich nicht.'],
  ['k2-b', 'Die hat mich nicht gesehen.'],
  ['k2-c', 'Vielleicht hat sie gerade Sorgen.'],
];
const TH_GEFUEHLE = ['traurig', 'ruhig', 'besorgt', 'wütend'];
const TH_HANDLUNG = ['ziehe mich zurück', 'grüße beim nächsten Mal wieder', 'frage, ob alles okay ist'];
const KETTE = [
  { s: 'Dein Freund sagt das Treffen kurzfristig ab.', g: [['„Er hat keine Lust auf mich.“', '#d4446c'], ['„Vielleicht ist etwas dazwischengekommen.“', '#0e8a73']] },
  { s: 'Die Lehrerin bittet dich, nach der Stunde zu bleiben.', g: [['„Jetzt bekomme ich Ärger.“', '#d4446c'], ['„Mal sehen, was sie will.“', '#0e8a73']] },
];
const KETTE_KARTEN = ['Dein Freund sagt das Treffen kurzfristig ab.', 'Die Lehrerin bittet dich, nach der Stunde zu bleiben.', 'In der Gruppe lachen alle, als du reinkommst.', 'Du bekommst eine schlechte Note zurück.', 'Jemand schaut dich im Bus lange an.', 'Du sollst morgen beim Training vorspielen.'];

const BEWEISE = [
  'Im letzten Test habe ich viele Fehler gemacht.', 'Bruchrechnen habe ich nach dem Üben verstanden.', 'Ich fühle mich dumm, wenn ich etwas nicht sofort verstehe.', 'Beim Einkaufen rechne ich schnell aus, was alles kostet.',
  'Die anderen sind oft schneller fertig.', 'Mein Lehrer hat gesagt, dass ich mich verbessert habe.', 'Für den letzten Test habe ich fast nichts gelernt.', 'Mathe macht mir keinen Spaß.',
];
const NEUER_GEDANKE = ['Ich bin ein Mathe-Genie.', 'Ich bin einfach zu dumm.', 'Mathe ist schwer für mich, aber mit Üben werde ich besser.'];
const FAELLE = ['Alle in der Klasse finden mich komisch.', 'Wenn ich mich melde, lachen alle.', 'Ich kann gar nichts.', 'Mein Freund will nichts mehr mit mir zu tun haben.', 'Ich finde nie einen Praktikumsplatz.', 'Beim Sport bin ich der Schlechteste.'];
const BRILLEN = [['#1b2233', '🕶️', 'Schwarze Brille', 'sieht nur das Schlechte'], ['#e86aa0', '🌸', 'Rosa Brille', 'redet alles schön'], ['#2f7fbf', '🔍', 'Detektiv-Brille', 'schaut auf die Fakten']];
const BRILLEN_SIT = [
  ['⚽', 'Du schießt beim Fußball ein Eigentor.', ['Ich bin der schlechteste Spieler der Welt.', 'Macht nichts, ich bin trotzdem der Beste!', 'Das war ein Fehler. Ich habe auch gute Pässe gespielt.']],
  ['📱', 'Deine Freundin antwortet nicht.', ['Vielleicht hat sie keinen Akku. Ich frage morgen nach.', 'Sie ist sauer und will nichts mehr von mir.', 'Sie plant bestimmt eine Überraschung für mich!']],
  ['📝', 'Du hast eine schlechte Note in Deutsch.', ['Der Lehrer hat sich bestimmt verrechnet.', 'Ich habe nicht genug geübt. Nächstes Mal frage ich früher nach.', 'Ich bin zu dumm für alles.']],
  ['🎉', 'Du bist auf einer Party und kennst kaum jemanden.', ['Da redet bestimmt niemand mit mir.', 'Ich kenne zwei Leute. Mit denen fange ich an.', 'Alle werden mich sofort lieben.']],
];
const FAKT_GEDANKE = [['Ich habe eine 3 in Mathe.', 'F'], ['Ich bin schlecht in Mathe.', 'G'], ['Es regnet.', 'F'], ['Heute ist ein schrecklicher Tag.', 'G'], ['Lena hat mich heute nicht gegrüßt.', 'F'], ['Lena mag mich nicht.', 'G'], ['Ich habe drei Tore geschossen.', 'F'], ['Ich bin der beste Spieler.', 'G'], ['Ich habe zu spät angefangen zu lernen.', 'F'], ['Ich schaffe das nie.', 'G']];
const CHECK_FRAGEN = [['🔍', 'Stimmt das wirklich? Was sind die Fakten?'], ['🤝', 'Was würde ich einem Freund in dieser Lage sagen?'], ['💡', 'Hilft mir dieser Gedanke weiter?']];

const KT_SAETZE = [['Das schaffst du eh nicht.', 'K'], ['Ein Fehler, kein Weltuntergang.', 'T'], ['Alle anderen sind besser als du.', 'K'], ['Du hast schon Schwierigeres geschafft.', 'T'], ['Wie peinlich, alle haben es gesehen.', 'K'], ['Was kannst du beim nächsten Mal anders machen?', 'T'], ['Du machst immer alles falsch.', 'K'], ['Atme durch und probier es noch einmal.', 'T'], ['Versuch es gar nicht erst.', 'K'], ['Du musst nicht perfekt sein.', 'T'], ['Du bist so dumm.', 'K'], ['Schritt für Schritt.', 'T']];
const ELFMETER = ['„Du Versager!“', '„Kann passieren.“', '„Jetzt hassen dich alle.“', '„Nächstes Mal schießt du in die andere Ecke.“', '„Du hättest gar nicht schießen sollen.“', '„Du warst mutig, dass du geschossen hast.“'];
const TRAINER_SAETZE = ['Du schaffst das.', 'Schritt für Schritt.', 'Fehler gehören dazu.', 'Atme durch. Weiter geht’s.', 'Du hast schon Schwierigeres geschafft.', 'Du musst nicht perfekt sein.'];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const GED_CSS = `
.strich { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.strich > div { border: 0.5mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; min-height: 52mm; align-content: start; }
.strich b { font: 700 11pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.vn { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.vn > div { border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 1.5mm; }
.vn h4 { margin: 0; font: 700 12pt 'Bricolage'; }
.vn .reihe { display: flex; justify-content: space-between; align-items: center; font-size: 10pt; }
.vn .reihe i { width: 18mm; height: 10mm; border: 0.5mm solid currentColor; border-radius: 2mm; background: #fff; }
.zug { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.zug svg { width: 100%; height: 100%; }
.fallen { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.fallen > div { border-radius: 3mm; padding: 2mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; background: var(--kz); }
.fallen .e { font-size: 17pt; } .fallen b { font: 700 9.5pt 'Bricolage'; color: var(--k); } .fallen span:last-child { font-size: 8pt; }
.fallen-liste { display: grid; gap: 0; flex: none; }
.fallen-liste > div { display: grid; grid-template-columns: 1fr auto; gap: 3mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.7mm 0; font-size: 10.5pt; font-weight: 700; }
.fallen-liste .icons { display: flex; gap: 1.2mm; font-family: 'Noto Color Emoji'; font-size: 12pt; }
.fallen-liste .icons span { width: 7.5mm; height: 7.5mm; border: 0.35mm solid var(--km); border-radius: 50%; display: grid; place-items: center; }
.theater { display: grid; gap: 2.5mm; flex: none; }
.theater > div { display: grid; grid-template-columns: 26mm 1fr; gap: 3mm; align-items: center; border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2mm 3mm; }
.theater .gedanke { background: var(--kz); border-radius: 3mm; padding: 1.5mm 3mm; font-weight: 700; font-size: 11pt; justify-self: start; }
.theater .wahl { display: flex; flex-wrap: wrap; gap: 1mm 1.5mm; font-size: 9.5pt; align-items: center; }
.theater .wahl span { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm; }
.theater .wahl b { color: var(--k); font-size: 9pt; margin-right: 1mm; }
.kette { display: grid; grid-template-columns: 1fr 8mm 1.25fr 8mm 1fr; gap: 1.5mm; align-items: center; flex: none; }
.kette .glied { border-radius: 3.5mm; padding: 2.5mm 3mm; font-size: 10.3pt; display: grid; gap: .8mm; min-height: 26mm; align-content: center; }
.kette .glied b { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .06em; }
.kette .pf { text-align: center; font-size: 16pt; color: var(--k); }
.kette .gs { display: grid; gap: 1mm; font-size: 9.5pt; }
.kette .gs span { display: flex; gap: 1.5mm; align-items: center; } .kette .gs i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 50%; flex: none; }
.zitrone { display: grid; grid-template-columns: 36mm 1fr; gap: 4mm; align-items: center; background: #fdf6c8; border-radius: 4mm; padding: 3mm 4mm; flex: none; }
.zitrone .e { font-size: 52pt; text-align: center; font-family: 'Noto Color Emoji'; }
table.beweise { width: 100%; border-collapse: collapse; flex: none; }
table.beweise th { font: 700 8pt 'Bricolage'; text-transform: uppercase; letter-spacing: .04em; padding: 0 1mm 1mm; text-align: center; line-height: 1.15; }
table.beweise td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.beweise td.c { width: 21mm; text-align: center; } table.beweise td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.rollen3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.rollen3 > div { border-radius: 3.5mm; padding: 2.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; }
.rollen3 .e { font-size: 18pt; } .rollen3 b { font: 700 11pt 'Bricolage'; } .rollen3 span:last-child { font-size: 9pt; }
.urteil { display: grid; gap: 1.5mm; flex: none; }
.urteil span { display: flex; gap: 2mm; align-items: center; border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 3mm; font-weight: 700; font-size: 10.5pt; }
.urteil i { width: 5mm; height: 5mm; border-radius: 50%; border: 0.45mm solid var(--k); flex: none; }
.brillen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.brillen > div { border-radius: 3.5mm; padding: 2.5mm; display: grid; grid-template-columns: auto 1fr; gap: 0 2.5mm; align-items: center; border: 0.6mm solid; }
.brillen .e { font-size: 20pt; grid-row: span 2; } .brillen b { font: 700 11pt 'Bricolage'; } .brillen span:last-child { font-size: 9pt; color: var(--leise); }
.brille-sit { display: grid; gap: 2mm; flex: none; }
.brille-sit > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2mm 3mm; display: grid; gap: 1mm; }
.brille-sit .s { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2mm; align-items: center; }
.brille-sit .g { display: grid; grid-template-columns: 1fr auto; gap: 2mm; align-items: center; font-size: 10pt; border-top: 0.3mm solid var(--linie); padding-top: .8mm; }
.brille-sit .dots { display: flex; gap: 1.5mm; } .brille-sit .dots i { width: 5mm; height: 5mm; border-radius: 50%; border: 0.6mm solid; display: inline-block; }
.taschenkarte { border: 0.5mm dashed var(--leise); border-radius: 4mm; padding: 4mm 5mm; display: grid; gap: 2mm; flex: none; position: relative; background: #fff; }
.taschenkarte::before { content: "✂"; position: absolute; top: -3.4mm; left: 6mm; background: #fff; color: var(--leise); font-size: 11pt; padding: 0 1mm; }
.taschenkarte h3 { font-size: 15pt; color: var(--k); }
.taschenkarte .fr { display: flex; gap: 2.5mm; align-items: center; font-size: 11.5pt; font-weight: 700; }
.taschenkarte .fr .e { font-size: 16pt; }
table.kt { width: 100%; border-collapse: collapse; flex: none; }
table.kt th { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.kt td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.5pt; font-weight: 700; }
table.kt td.c { width: 24mm; text-align: center; } table.kt td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.stuehle { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.stuehle > div { border-radius: 4mm; padding: 3mm; display: grid; grid-template-columns: 30mm 1fr; gap: 3mm; align-items: center; }
.stuehle b { font: 700 13pt 'Bricolage'; } .stuehle p { font-size: 10pt; }
.freund { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.freund > div { border-radius: 4mm; padding: 3mm 3.5mm; display: grid; gap: 1.5mm; align-content: start; }
.freund h4 { margin: 0; font: 700 11.5pt 'Bricolage'; }
.freund .o span { display: flex; gap: 2mm; align-items: center; font-size: 10pt; padding: .8mm 0; border-bottom: 0.3mm solid var(--linie); }
.freund .o i { width: 4.8mm; height: 4.8mm; border-radius: 50%; border: 0.45mm solid currentColor; flex: none; }
table.drei { width: 100%; border-collapse: collapse; flex: none; }
table.drei th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 1mm; text-align: center; }
table.drei td { border-top: 0.3mm solid var(--linie); padding: 2.2mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.drei td.r { text-align: left; font-weight: 700; } table.drei td i { display: inline-block; width: 16mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
.trainerkarte { border: 0.8mm solid var(--k); border-radius: 5mm; padding: 3mm 5mm; display: grid; grid-template-columns: 1fr 34mm; gap: 4mm; flex: none; min-height: 30mm; background: var(--kz); }
.trainerkarte h3 { font-size: 16pt; color: var(--k); }
.trainerkarte .feld { border: 0.5mm dashed var(--km); border-radius: 3mm; background: #fff; }
`;

// ---------------------------------------------------------------- Grafiken
function zugSvg() {
  let s = `<svg viewBox="0 0 200 64" preserveAspectRatio="xMidYMid meet"><line x1="0" y1="56" x2="200" y2="56" stroke="#9aa2b1" stroke-width="1"/>`;
  for (let x = 4; x < 200; x += 8) s += `<rect x="${x}" y="56.5" width="4" height="2.4" fill="#c9d0da"/>`;
  s += `<path d="M168 22 h22 a6 6 0 0 1 6 6 v22 h-28 Z" fill="#0e8a73"/><rect x="172" y="26" width="9" height="9" rx="1.5" fill="#dcf2ec"/><rect x="186" y="10" width="5" height="12" fill="#0e8a73"/>`;
  [[118, '#dcf2ec'], [68, '#eceafc'], [18, '#fdf0d8']].forEach(([x, f], i) => (s += `<rect x="${x}" y="20" width="46" height="30" rx="4" fill="${f}" stroke="#5b6474" stroke-width="0.7"/><text x="${x + 4}" y="27" font-family="Bricolage" font-weight="700" font-size="4.4" fill="#5b6474">Gedanke ${3 - i}</text><line x1="${x + 46}" y1="40" x2="${x + 50}" y2="40" stroke="#5b6474" stroke-width="1"/>`));
  for (const x of [30, 52, 80, 102, 130, 152, 175, 190]) s += `<circle cx="${x}" cy="52" r="3.6" fill="#1b2233"/><circle cx="${x}" cy="52" r="1.4" fill="#c9d0da"/>`;
  s += `<path d="M190 10 q6 -6 2 -9 q-6 -2 -4 -6" fill="none" stroke="#c9d0da" stroke-width="2" stroke-linecap="round"/>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Gedanken bemerken, Denkfallen erkennen, Gedanken prüfen und freundlich mit dir reden', [['u-ines', 80], ['u-sami', 80], ['u-nele', 60], ['u-ben', 82], ['u-mia', 80], ['u-finn', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'In deinem Kopf läuft fast ständig ein Film: Gedanken kommen und gehen, ohne dass du sie bestellst. Manche helfen dir, andere ziehen dich runter. In diesem Kapitel zählst du deine Gedanken, merkst im Experiment, dass man Gedanken nicht wegdrücken kann, und lernst die häufigsten Denkfallen kennen.', [
    ['1.1', 'Der Gedanken-Zähler', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['1.2', 'Experiment: Der rosa Elefant', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['1.3', 'Der Gedanken-Zug', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'zeichnen'])],
    ['1.4', 'Denkfallen-Detektive', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'])],
  ], 'Was geht eigentlich in meinem Kopf vor?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Der Gedanken-Zähler', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Eine Minute lang sitzt du still. Jedes Mal, wenn ein neuer Gedanke kommt, machst du einen Strich. Egal welcher Gedanke: „Hunger“, „Ist das langweilig“, „Was mache ich nachher?“</p>
    ${vorhersage('Wie viele Gedanken kommen in einer Minute?', ['weniger als 5', '5 bis 10', 'mehr als 10'])}
    <div class="strich">${['Meine Striche', 'Zweiter Versuch', 'Platz zum Zählen'].map((t, i) => `<div><b>${t}</b></div>`).slice(0, 2).join('')}<div style="border-style:dashed"><b>${ic('auge')} Mein Ergebnis</b>${feld('Versuch 1:', 'Gedanken', 12)}${feld('Versuch 2:', 'Gedanken', 12)}</div></div>
    ${teil('!', 'Wohin sind deine Gedanken gereist? Kreuz an, was dabei war.')}
    ${tickliste(ZEITEN, 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 52mm">
      ${wissen('Forscher haben herausgefunden: Fast die Hälfte der Zeit sind Menschen in Gedanken woanders als bei dem, was sie gerade tun. Oft in der Vergangenheit oder in der Zukunft. Das ist ganz normal. Es hilft aber, es zu <b>bemerken</b>.')}
      ${peep('k1-zaehlen', 52)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Experiment: Der rosa Elefant', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Zwei Runden, je eine Minute. Jedes Mal, wenn ein rosa Elefant in deinem Kopf auftaucht, machst du einen Strich.</p>
    ${vorhersage('In welcher Runde denkst du öfter an den Elefanten?', ['Runde 1', 'Runde 2', 'gleich oft'])}
    <div class="vn">
      <div style="background:#f3f5f8"><h4>Runde 1: Denk, was du willst.</h4><p class="klein">Lass die Gedanken einfach kommen.</p><div class="reihe">Elefanten-Striche<i></i></div></div>
      <div style="background:#fbe3ea;color:#b23157"><h4>Runde 2: Denk auf keinen Fall an einen rosa Elefanten!</h4><p class="klein" style="color:#b23157">Wirklich nicht. Kein rosa Elefant!</p><div class="reihe">Elefanten-Striche<i></i></div></div>
    </div>
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${sprecher(peep('k1-elefant', 56), 'Ich sollte nicht an ihn denken … und dann war er die ganze Zeit da!', 26)}</div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Wer einen Gedanken wegdrücken will, denkt ihn meistens noch öfter. Das hat der Forscher Daniel Wegner mit einem weißen Bären gezeigt. Das heißt für dich: Unangenehme Gedanken muss man nicht wegschieben. Besser: bemerken, ein Wort dafür finden und weiterziehen lassen. Wie das geht, übst du auf der nächsten Seite.')}
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Der Gedanken-Zug', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'zeichnen']))}
    <p class="lead">Stell dir vor, du stehst an einem Bahnhof. Ein langer Zug fährt langsam vorbei. Jeder Gedanke ist ein Wagen. Du schaust ihn an, und du lässt ihn weiterfahren. Du musst nicht einsteigen.</p>
    ${aktion('herz', 'So geht die Übung', ['Deine Lehrerin oder dein Lehrer leitet an. Du schließt die Augen oder schaust auf den Tisch.', 'Kommt ein Gedanke, setzt du ihn in Gedanken auf einen Wagen. Du gibst ihm einen kurzen Namen: „Sorge“, „Plan“, „Erinnerung“.', 'Dann fährt der Wagen weiter. Wenn du gemerkt hast, dass du doch eingestiegen bist, ist das okay. Du steigst einfach wieder aus.'])}
    <div class="zug">${zugSvg()}</div>
    ${teil('!', 'Welche Wagen sind vorbeigefahren? Schreib ein Wort oder zeichne in drei Wagen hinein.')}
    ${ideen('Wagen-Namen:', [['😟', 'Sorge'], ['📋', 'Plan'], ['🕰️', 'Erinnerung'], ['😋', 'Hunger'], ['🎮', 'Spiel'], ['💬', 'Gespräch'], ['🥱', 'langweilig'], ['❤️', 'jemand, den ich mag']])}
    ${ankreuzen('Bist du in einen Wagen eingestiegen?', ['nie', 'ein paar Mal', 'oft'])}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Denkfallen-Detektive', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Manche Gedanken tappen in eine Falle: Sie klingen wahr, sind es aber nicht. Hier sind die sechs häufigsten Denkfallen.</p>
    <div class="fallen">${DENKFALLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('karten', 'In der Gruppe', 'Legt die zwölf Gedanken-Karten unter die Falle, in die sie tappen. Manchmal passen zwei. Dann vergleicht ihr mit einer anderen Gruppe.')}
    ${teil('!', 'Und hier im Heft: In welche Falle tappt der Gedanke? Kreis das Zeichen ein.')}
    <div class="fallen-liste">${FALLEN_SAETZE.map((t) => `<div><span>„${esc(t)}“</span><span class="icons">${DENKFALLEN.map(([e]) => `<span>${e}</span>`).join('')}</span></div>`).join('')}</div>
    ${check(['Ich bemerke, wenn meine Gedanken wandern.', 'Ich weiß, dass man Gedanken nicht wegdrücken kann.', 'Ich kenne mindestens drei Denkfallen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Zwei Menschen erleben genau dasselbe und fühlen sich ganz verschieden. Woran liegt das? An dem, was sie in dem Moment denken. Gedanken lösen Gefühle aus, und Gefühle bestimmen, was wir tun. In diesem Kapitel spielst du das in Szenen nach, baust Gedanken-Ketten auf dem Boden und testest, wie stark ein Gedanke auf deinen Körper wirkt.', [
    ['2.1', 'Eine Situation, drei Gedanken', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Theater'])],
    ['2.2', 'Die Gedanken-Kette', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.3', 'Das Zitronen-Experiment', meta(['uhr', '10 Min'], ['allein', 'allein'])],
    ['2.4', 'Atemzüge zählen', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie hängen Denken, Fühlen und Handeln zusammen?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Eine Situation, drei Gedanken', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Theater']))}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('auge')} Die Situation</p><p style="font-size:13pt;font-weight:700">Du grüßt eine Mitschülerin im Gang. Sie grüßt nicht zurück und geht einfach weiter.</p></div>
    ${aktion('raum', 'So geht es', ['Drei Freiwillige bekommen je eine geheime Gedanken-Karte.', 'Nacheinander spielen sie die Situation: Wie schauen sie? Was tun sie danach? Ohne den Gedanken zu verraten.', 'Die Klasse rät, welcher Gedanke dahintersteckt.'])}
    ${teil('!', 'Was fühlt man mit diesem Gedanken? Was tut man? Kreis jeweils ein.')}
    <div class="theater">${THEATER.map(([k, g]) => `<div>${peep(k, 24)}<div style="display:grid;gap:1.2mm"><span class="gedanke">💭 „${g}“</span><div class="wahl"><b>Gefühl:</b>${TH_GEFUEHLE.map((x) => `<span>${x}</span>`).join('')}</div><div class="wahl"><b>Ich …</b>${TH_HANDLUNG.map((x) => `<span>${x}</span>`).join('')}</div></div></div>`).join('')}</div>
    ${wissen('Nicht die Situation macht das Gefühl, sondern vor allem der Gedanke dazu. Das ist eine gute Nachricht: Gedanken kann man prüfen und ändern, die Situation oft nicht.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Die Gedanken-Kette', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Auf dem Boden liegen drei Blätter: <b>Situation</b>, <b>Gedanke</b>, <b>Gefühl und Handlung</b>. Ihr geht die Kette wie einen Weg.</p>
    ${aktion('karten', 'So geht es', ['Eine Person zieht eine Situationskarte und stellt sich auf das erste Blatt.', 'Auf dem zweiten Blatt sagt sie einen Gedanken dazu, der einem schnell einfällt.', 'Auf dem dritten Blatt: Wie fühle ich mich? Was tue ich?', 'Zurück zum zweiten Blatt: Die Gruppe schlägt einen anderen Gedanken vor. Was ändert sich am Ende?'])}
    ${KETTE.map((k) => `<div class="kette">
      <div class="glied" style="background:#f3f5f8"><b style="color:var(--leise)">Situation</b>${esc(k.s)}</div><span class="pf">➜</span>
      <div class="glied" style="background:var(--kz)"><b style="color:var(--k)">Gedanke</b>${k.g.map(([g, f]) => `<span style="color:${f};font-weight:700">${esc(g)}</span>`).join('')}</div><span class="pf">➜</span>
      <div class="glied" style="border:0.4mm solid var(--km)"><b style="color:var(--k)">Gefühl</b><div class="gs">${k.g.map(([g, f], i) => `<span style="color:${f}">Gedanke ${i + 1}: <i></i>😟 <i></i>🙂</span>`).join('')}</div></div>
    </div>`).join('')}
    ${ankreuzen('Ich bin die Kette gegangen:', ['ja', 'noch nicht'])}
    ${wissen('Fachleute nennen das das <b>ABC</b> der Gefühle: A ist die Situation, B der Gedanke darüber, C das Gefühl und was du tust. Wer B ändert, ändert oft auch C.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Das Zitronen-Experiment', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <div class="zitrone"><span class="e">🍋</span><div style="display:grid;gap:1.5mm"><p class="lead">Kann ein Gedanke deinen Körper verändern? Deine Lehrerin oder dein Lehrer beschreibt eine Zitrone ganz genau. Du schließt die Augen und stellst sie dir vor. Achte auf deinen Mund.</p></div></div>
    ${vorhersage('Was passiert in deinem Mund?', ['nichts', 'mehr Spucke', 'weniger Spucke'])}
    ${ankreuzen('Was ist passiert?', ['nichts', 'mehr Spucke', 'Gänsehaut', 'Gesicht verzogen'])}
    ${wissen('Dein Körper reagiert auf Gedanken fast so wie auf echte Dinge. Darum macht ein Angst-Gedanke Herzklopfen, auch wenn gar keine Gefahr da ist. Und darum kann ein ruhiger Gedanke den Körper auch beruhigen.')}
    ${ueb('2.4', 'Atemzüge zählen', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    ${aktion('herz', 'So geht es', 'Zähl deine Atemzüge beim Ausatmen: 1, 2, 3 … bis 10. Dann fängst du wieder bei 1 an. Wenn du merkst, dass ein Gedanke dich weggezogen hat, ist das kein Fehler. Du machst einen Strich und beginnst wieder bei 1. Fünf Minuten lang.')}
    <div class="ankreuzen">${feld('So oft bin ich abgeschweift:', 'Striche', 14)}${feld('So oft bis 10 geschafft:', '', 12)}</div>
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k2-zitrone', 36)}</div>
    ${check(['Ich weiß, dass Gedanken Gefühle auslösen.', 'Ich kann zu einer Situation einen anderen Gedanken finden.', 'Ich merke, wenn meine Gedanken abschweifen.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Nicht alles, was du denkst, stimmt. Gedanken sind keine Tatsachen. Wie ein Detektiv kannst du sie prüfen: Was spricht dafür, was dagegen? In diesem Kapitel stellst du einen Gedanken vor Gericht, probierst verschiedene Gedanken-Brillen auf und lernst, Fakten von Meinungen zu unterscheiden.', [
    ['3.1', 'Gedanken vor Gericht', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['3.2', 'Die Gedanken-Brillen', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Fakt oder Gedanke?', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['3.4', 'Mein Gedanken-Check', meta(['uhr', '15 Min'], ['stift', 'gestalten'])],
  ], 'Stimmt das, was ich denke, wirklich?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Gedanken vor Gericht', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <div class="rollen3">
      <div style="background:#fbe3ea"><span class="e">👉</span><b style="color:#b23157">Anklage</b><span>sammelt Beweise, dass der Gedanke stimmt</span></div>
      <div style="background:#dcf2ec"><span class="e">🛡️</span><b style="color:#0b6b59">Verteidigung</b><span>sammelt Beweise, dass er nicht stimmt</span></div>
      <div style="background:#eceafc"><span class="e">⚖️</span><b style="color:#3d33a8">Richter</b><span>hört beide an und findet ein faires Urteil</span></div>
    </div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('auge')} Der erste Fall: „Ich bin zu dumm für Mathe.“</p><p>Lest die Aussagen. Ist das ein Beweis dafür, ein Beweis dagegen oder gar kein Beweis, nur ein Gefühl? Kreuzt an.</p></div>
    <table class="beweise"><thead><tr><th></th><th style="color:#b23157">Beweis dafür</th><th style="color:#0b6b59">Beweis dagegen</th><th style="color:var(--leise)">kein Beweis, nur Gefühl</th></tr></thead><tbody>
      ${BEWEISE.map((t) => `<tr><td>${esc(t)}</td><td class="c" style="color:#b23157"><i></i></td><td class="c" style="color:#0b6b59"><i></i></td><td class="c" style="color:var(--leise)"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('⚖', 'Das Urteil: Welcher Gedanke ist fair? Kreuz an.')}
    <div class="urteil">${NEUER_GEDANKE.map((t) => `<span><i></i>${esc(t)}</span>`).join('')}</div>
    ${aktion('karten', 'Weitere Fälle', 'Zieht eine Fall-Karte und verteilt die Rollen. Anklage und Verteidigung haben je zwei Minuten, dann spricht der Richter das Urteil. Danach wechseln die Rollen.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Die Gedanken-Brillen', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Jeder Gedanke ist wie eine Brille: Je nachdem, welche du aufhast, sieht die Welt anders aus.</p>
    <div class="brillen">${BRILLEN.map(([f, e, t, b]) => `<div style="border-color:${f}"><span class="e">${e}</span><b style="color:${f}">${t}</b><span>${b}</span></div>`).join('')}</div>
    ${teil('!', 'Durch welche Brille ist der Gedanke gedacht? Mal den passenden Kreis aus: schwarz, rosa oder blau.')}
    <div class="brille-sit">${BRILLEN_SIT.map(([e, s2, g]) => `<div><span class="s"><span class="e">${e}</span>${esc(s2)}</span>${g.map((x) => `<div class="g"><span>„${esc(x)}“</span><span class="dots">${BRILLEN.map(([f]) => `<i style="border-color:${f}"></i>`).join('')}</span></div>`).join('')}</div>`).join('')}</div>
    ${wissen('Die schwarze Brille macht traurig und mutlos. Die rosa Brille fühlt sich gut an, übersieht aber Probleme. Die <b>Detektiv-Brille</b> schaut auf die Fakten und findet einen nächsten Schritt.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Fakt oder Gedanke?', meta(['uhr', '15 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Eine Seite des Raums heißt <b>Fakt</b>: Das kann man sehen, zählen oder beweisen. Die andere heißt <b>Gedanke</b>: eine Meinung, eine Vermutung, ein Urteil. Eure Lehrerin oder euer Lehrer liest Sätze vor, und ihr lauft auf die passende Seite.</p>
    <div class="vn">
      <div style="background:#eef4fb;color:#2f7fbf"><h4>📏 Fakt</h4><p style="color:var(--tinte)">„Ich habe eine 3 in Mathe.“</p></div>
      <div style="background:#fbe3ea;color:#b23157"><h4>💭 Gedanke</h4><p style="color:var(--tinte)">„Ich bin schlecht in Mathe.“</p></div>
    </div>
    <div class="ankreuzen">${feld('Ich stand', 'von 10 Malen auf der richtigen Seite.', 12)}</div>
    ${wissen('Gedanken fühlen sich oft an wie Fakten. Wer merkt „Das ist ein Gedanke, keine Tatsache“, gewinnt Abstand und kann prüfen, ob er stimmt.')}
    ${ueb('3.4', 'Mein Gedanken-Check', meta(['uhr', '15 Min'], ['stift', 'gestalten']))}
    <p>Schneid die Karte aus, gestalte sie und steck sie ins Etui oder ins Handy-Cover. Wenn dich ein Gedanke runterzieht, stellst du dir diese drei Fragen.</p>
    <div class="taschenkarte"><h3>${ic('auge')} Mein Gedanken-Check</h3>${CHECK_FRAGEN.map(([e, t], i) => `<div class="fr"><span class="e">${e}</span>${i + 1}. ${t}</div>`).join('')}</div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k3-detektiv', 40)}</div>
    ${check(['Ich kann einen Gedanken wie ein Detektiv prüfen.', 'Ich erkenne die schwarze und die rosa Brille.', 'Ich kann Fakten und Gedanken unterscheiden.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'In jedem Kopf gibt es eine Stimme, die mit dir redet. Manchmal ist sie wie ein strenger Kritiker, der dich klein macht. Sie kann aber auch wie ein guter Trainer sein: ehrlich und trotzdem auf deiner Seite. In diesem Kapitel lernst du beide kennen, setzt dich auf zwei Stühle und testest, was ein guter Satz an dich selbst bewirkt.', [
    ['4.1', 'Kritiker oder Trainer?', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['4.2', 'Zwei Stühle', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['4.3', 'Der Freundes-Test', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['4.4', 'Das Selbstgespräch-Experiment und meine Trainer-Karte', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['stift', 'gestalten'])],
  ], 'Wie rede ich mit mir selbst?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Kritiker oder Trainer?', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <div class="zwei" style="align-items:end">
      ${sprecher(peep('k4-kritiker', 46), 'Das schaffst du eh nicht.', 24)}
      ${sprecher(peep('k4-trainer', 46), 'Das ist schwer. Probier es Schritt für Schritt.', 24)}
    </div>
    <p class="lead">Wer redet hier? Der <b>Kritiker</b> macht dich klein. Der <b>Trainer</b> ist ehrlich, aber auf deiner Seite. Kreuzt zu zweit an.</p>
    <table class="kt"><thead><tr><th></th><th style="color:#b23157">😠 Kritiker</th><th style="color:#0b6b59">💪 Trainer</th></tr></thead><tbody>
      ${KT_SAETZE.map(([t]) => `<tr><td>„${esc(t)}“</td><td class="c" style="color:#b23157"><i></i></td><td class="c" style="color:#0b6b59"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Ein guter Trainer sagt nicht „Du bist der Größte“. Er sagt ehrlich, was schiefging, und hilft dir, es beim nächsten Mal besser zu machen. Genau so kannst du mit dir selbst reden.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Zwei Stühle', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Zwei Stühle stehen sich gegenüber. Auf dem einen sitzt der Kritiker, auf dem anderen der Trainer. Du wechselst hin und her.</p>
    <div class="stuehle">
      <div style="background:#fbe3ea">${peep('k4-kritiker', 34)}<div><b style="color:#b23157">Stuhl 1: Kritiker</b><p>Lies den Kritiker-Satz von der Karte vor. So streng, wie er klingt.</p></div></div>
      <div style="background:#dcf2ec">${peep('k4-trainer', 34)}<div><b style="color:#0b6b59">Stuhl 2: Trainer</b><p>Setz dich um und antworte als Trainer: ehrlich, freundlich, mit einem nächsten Schritt.</p></div></div>
    </div>
    ${aktion('gruppe', 'Zu dritt', ['Eine Person spielt, eine hilft mit Ideen, eine beobachtet.', 'Zieht eine Kritiker-Karte. Die spielende Person geht auf Stuhl 1, dann auf Stuhl 2.', 'Der Beobachter sagt: Hat der Trainer überzeugt? Was war gut?', 'Dann wechseln die Rollen. Jeder ist einmal dran.'])}
    ${ideen('Trainer-Starthilfe:', [['💬', 'Das war schwer, weil …'], ['🔁', 'Nächstes Mal …'], ['⭐', 'Gut war schon, dass …'], ['🪜', 'Der erste Schritt ist …']])}
    ${ankreuzen('Wie hat sich der Trainer-Stuhl angefühlt?', ['gut', 'komisch', 'beides'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k3-richter', 40)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Der Freundes-Test', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <div class="box voll"><p style="font-size:12.5pt;font-weight:700">Im wichtigsten Spiel der Saison verschießt du den entscheidenden Elfmeter.</p></div>
    <div class="freund">
      <div style="background:#f3f5f8;color:#b23157"><h4>Was sagst du zu <u>dir</u>? Kreuz an.</h4><div class="o">${ELFMETER.map((t) => `<span style="color:var(--tinte)"><i style="color:#b23157"></i>${t}</span>`).join('')}</div></div>
      <div style="background:var(--kz);color:var(--k)"><h4>Was sagst du zu deinem <u>besten Freund</u>, wenn ihm das passiert?</h4><div class="o">${ELFMETER.map((t) => `<span style="color:var(--tinte)"><i style="color:var(--k)"></i>${t}</span>`).join('')}</div></div>
    </div>
    ${ankreuzen('Bist du mit dir strenger als mit einem Freund?', ['ja', 'gleich', 'nein'])}
    ${wissen('Viele Menschen reden mit sich selbst viel härter als mit Freunden. Dabei hilft dir Freundlichkeit mit dir selbst, schneller wieder aufzustehen. Fachleute nennen das <b>Selbstmitgefühl</b>.')}
    ${aktion('herz', 'Die freundliche Hand', 'Leg eine Hand auf dein Herz oder auf den Arm. Atme langsam. Sag leise zu dir: „Das ist gerade schwer. Anderen geht es auch manchmal so. Ich darf freundlich zu mir sein.“ Eine Minute lang.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k4-freund', 44)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Das Selbstgespräch-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Stell dich auf ein Bein und schließ die Augen. Dein Partner zählt die Sekunden, bis du den Fuß absetzt. Drei Runden, jede mit einem anderen Satz vorher.</p>
    ${vorhersage('In welcher Runde stehst du am längsten?', ['Runde 1', 'Runde 2', 'Runde 3'])}
    <table class="drei"><thead><tr><th></th><th>Vorher sagst du leise</th><th>Sekunden</th></tr></thead><tbody>
      ${[['Runde 1', 'nichts'], ['Runde 2', '„Ich schaffe das.“'], ['Runde 3', '„<i style="display:inline-block;border:0;border-bottom:0.3mm solid var(--linie);width:20mm;height:4mm;border-radius:0"></i>, du schaffst das!“ (mit deinem Namen)']].map(([r, t]) => `<tr><td class="r">${r}</td><td>${t}</td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Forscher haben gezeigt: Wer in schwierigen Momenten mit sich redet wie ein Trainer mit einem Sportler, also mit „du“ und dem eigenen Namen, bleibt oft ruhiger. Probier aus, was bei dir wirkt.')}
    ${teil('!', 'Meine Trainer-Karte: Such dir einen Satz aus oder erfinde einen. Gestalte die Karte.')}
    <div class="kreis-chips">${TRAINER_SAETZE.map((t) => `<span style="font-size:9.5pt">${t}</span>`).join('')}</div>
    <div class="trainerkarte"><div style="display:grid;gap:2mm;align-content:start"><h3>💪 Mein Trainer sagt:</h3><div class="satz"><span class="l"></span></div><div class="satz"><span class="l"></span></div></div><div class="feld"></div></div>
    ${check(['Ich erkenne meinen inneren Kritiker.', 'Ich kann mit mir reden wie ein guter Trainer.', 'Ich bin mit mir so freundlich wie mit einem Freund.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  const gedanken12 = [...FALLEN_SAETZE, 'Wenn ich das nicht schaffe, ist alles aus.', 'Die anderen finden mich bestimmt langweilig.', 'Ich bin immer der Letzte.', 'Das klappt sowieso nicht.'];
  b.push(raster('Denkfallen und Gedanken', 'Übung 1.4 · 1 Satz pro Gruppe', [...DENKFALLEN.map(([e, w, s2]) => karte('Denkfalle', vi[0], vi[1], 'Übung 1.4', { e, w, s: s2 })), ...gedanken12.slice(0, 6).map((w) => karte('Gedanke', vi[0], vi[1], 'Übung 1.4', { w: '„' + w + '“' }, 'text'))]));
  b.push(raster('Gedanken-Karten 2', 'Übung 1.4', [...gedanken12.slice(6).map((w) => karte('Gedanke', vi[0], vi[1], 'Übung 1.4', { w: '„' + w + '“' }, 'text')), ...Array(6).fill(leerkarte('Gedanke', vi[0], vi[1], 'eigener Gedanke'))]));
  b.push(raster('Theater und Gedanken-Kette', 'Übung 2.1 und 2.2', [...THEATER.map(([, g], i) => karte('geheimer Gedanke', gr[0], gr[1], 'Spieler ' + (i + 1), { e: '💭', w: '„' + g + '“' }, 'text')), ...KETTE_KARTEN.map((w) => karte('Situation', gr[0], gr[1], 'Gedanken-Kette', { w }, 'text')), ...Array(3).fill(leerkarte('Situation', gr[0], gr[1], 'eigene Situation'))]));
  [['Situation', '#5b6474', '#f3f5f8', 'Was ist passiert?'], ['Gedanke', '#0e8a73', '#dcf2ec', 'Was denke ich?'], ['Gefühl und Handlung', '#d4446c', '#fbe3ea', 'Wie fühle ich mich? Was tue ich?']].forEach(([t, f, z, sub], i) => b.push(`<section class="boden" style="background:${z}"><span class="sn" style="background:${f}">${['A', 'B', 'C'][i]}</span><h1 style="color:${f}">${t}</h1><span class="anf">${sub}</span><p class="bsp" style="font-size:9pt">Gedanken-Kette · Bodenblatt ${i + 1} von 3 · Übung 2.2</p></section>`));
  b.push(raster('Fall-Karten: Gedanken vor Gericht', 'Übung 3.1 · 1 Satz pro Dreiergruppe', [...FAELLE.map((w) => karte('Fall', or[0], or[1], 'Gericht', { e: '⚖️', w: '„' + w + '“' }, 'text')), ...[['👉', 'Anklage', 'sammelt Beweise dafür'], ['🛡️', 'Verteidigung', 'sammelt Beweise dagegen'], ['⚖️', 'Richter', 'fällt ein faires Urteil']].flatMap(([e, w, s2]) => [karte('Rolle', or[0], or[1], 'Gericht', { e, w, s: s2 }), karte('Rolle', or[0], or[1], 'Gericht', { e, w, s: s2 })])]));
  b.push(`<section class="pm"><h1 style="color:#e08a0b">Die Gedanken-Brillen</h1><p class="hinweis">Übung 3.2 · auf festes Papier drucken, ausschneiden, an einen Stab kleben</p><div style="flex:1;display:grid;grid-template-rows:repeat(3,1fr);gap:6mm">${BRILLEN.map(([f, e, t]) => `<div style="display:grid;place-items:center;border:0.4mm dashed #c9d0da;border-radius:4mm"><svg viewBox="0 0 160 50" style="width:150mm"><circle cx="40" cy="25" r="20" fill="${f}" fill-opacity="${t.startsWith('Detektiv') ? 0.18 : 0.75}" stroke="${f}" stroke-width="3"/><circle cx="120" cy="25" r="20" fill="${f}" fill-opacity="${t.startsWith('Detektiv') ? 0.18 : 0.75}" stroke="${f}" stroke-width="3"/><path d="M60 22 q20 -10 40 0" fill="none" stroke="${f}" stroke-width="3"/><text x="80" y="48" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="${f}">${t}</text></svg></div>`).join('')}</div></section>`);
  b.push(raster('Kritiker-Karten: Zwei Stühle', 'Übung 4.2 · 1 Satz pro Dreiergruppe', [...KT_SAETZE.filter(([, k]) => k === 'K').map(([w]) => karte('Kritiker', ro[0], ro[1], 'Stuhl 1', { e: '😠', w: '„' + w + '“' }, 'text')), ...['Ich habe die Hausaufgaben vergessen.', 'Mein Vortrag war nicht gut.', 'Ich habe im Spiel einen Fehler gemacht.', 'Ich habe mich gestritten.', 'Ich habe eine schlechte Note.', 'Ich habe mich nicht getraut zu fragen.'].map((w) => karte('Situation', ro[0], ro[1], 'dazu passend', { w }, 'text'))]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('selbstwert', 'passt zu Kapitel 4: Selbstwert und innerer Kritiker'), vid('hochstapler', 'Hintergrund: Wenn man denkt, man könne nichts'), vid('mindset', 'Wiederholung aus Heft #01: Denkweisen verändern das Lernen')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #04 · für Lehrpersonen</div><h1>Gedanken · vier Doppelstunden</h1>
    <p>Die Schüler bemerken ihre Gedanken, erleben in Experimenten, dass Gedanken sich nicht wegdrücken lassen und auf den Körper wirken, erkennen Denkfallen, prüfen Gedanken wie Detektive und lernen, freundlich und ermutigend mit sich selbst zu reden. Die Grundlage sind Methoden aus der kognitiven Verhaltenstherapie und der Achtsamkeit, als Spiele und Szenen umgesetzt.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was denke ich?</b><br>Gedanken-Zähler · Experiment rosa Elefant · Der Gedanken-Zug · Denkfallen-Detektive mit Karten</div>
    <div ${kap(2)}><b>2 · Gedanke, Gefühl, Handlung</b><br>Eine Situation, drei Gedanken (Szenen) · Gedanken-Kette auf dem Boden · Zitronen-Experiment · Atemzüge zählen</div>
    <div ${kap(3)}><b>3 · Gedanken prüfen</b><br>Gedanken vor Gericht · Gedanken-Brillen · Fakt oder Gedanke? im Raum · Mein Gedanken-Check als Taschenkarte</div>
    <div ${kap(4)}><b>4 · Mein innerer Trainer</b><br>Kritiker oder Trainer? · Zwei Stühle · Der Freundes-Test mit der freundlichen Hand · Selbstgespräch-Experiment · Meine Trainer-Karte</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Niemand muss eigene Gedanken laut sagen; in den Szenen werden Karten gespielt, keine eigenen Erlebnisse. Achten Sie bei „Gedanken vor Gericht“ auf sehr harte Selbsturteile („Ich bin nichts wert“, „Es wäre besser ohne mich“): nicht in der Gruppe bearbeiten, sondern nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was denke ich? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler bemerken, wie viele Gedanken kommen und gehen, erfahren, dass Wegdrücken nicht funktioniert, üben, Gedanken vorbeiziehen zu lassen, und lernen sechs Denkfallen kennen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6, Stoppuhr</li><li>Denkfallen- und Gedanken-Karten (Kartenbogen S. 1–2), 1 Satz pro Gruppe</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2.`, 'Heft S. 2'],
    ['3–18', `<b>1.1 Gedanken-Zähler.</b> Vorhersage, zwei Versuche zu je einer Minute, Striche zählen, Zeitrichtungen ankreuzen. Kurze Umfrage: Wer hatte mehr als zehn?`, 'Stoppuhr, Heft S. 3'],
    ['18–33', `<b>1.2 Der rosa Elefant.</b> Vorhersage; Runde 1 frei, Runde 2 mit Verbot. Striche vergleichen. ${sag('Gedanken kann man nicht wegdrücken. Man kann sie bemerken und weiterziehen lassen.')}`, 'Stoppuhr, Heft S. 4'],
    ['33–53', `<b>1.3 Der Gedanken-Zug.</b> Sie leiten etwa vier Minuten an (Text unten), danach zeichnen oder schreiben die Schüler drei Wagen und kreuzen an.`, 'Text unten, Heft S. 5'],
    ['53–90', `<b>1.4 Denkfallen-Detektive.</b> Sie stellen die sechs Fallen mit je einem Beispiel vor (5 Minuten). Gruppen legen die Karten (12 Minuten), vergleichen mit einer anderen Gruppe (5 Minuten); dann allein im Heft (8 Minuten) und Auflösung: ${FALLEN_SAETZE.map((t, i) => `${i + 1} ${FALLEN_LOESUNG[i]}`).join(', ')}.`, 'Karten, Heft S. 6'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box"><b>Der Gedanken-Zug zum Anleiten</b> <span class="leise">(langsam, mit Pausen)</span><br>Setz dich bequem hin und atme ein paarmal ruhig aus. · Stell dir vor, du stehst auf einem Bahnsteig. Vor dir fährt ganz langsam ein langer Zug vorbei, Wagen für Wagen … · Jedes Mal, wenn ein Gedanke kommt, setzt du ihn auf einen Wagen. Du gibst ihm ein Wort: „Sorge“, „Plan“, „Hunger“ … · Und dann lässt du den Wagen weiterfahren. Du musst nicht einsteigen … · Wenn du merkst, dass du doch eingestiegen bist und mitfährst, ist das ganz normal. Steig einfach wieder aus und stell dich auf den Bahnsteig … · Noch ein paar Wagen … · Der Zug fährt weiter, und du bleibst ruhig am Bahnsteig stehen. Atme noch einmal tief aus und öffne langsam die Augen.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Den Gedanken-Zug kürzer anleiten (zwei Minuten); bei den Denkfallen nur vier Fallen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Gedanken-Zähler: Gedankenwandern ist häufig, in einer großen Studie etwa die Hälfte der wachen Zeit (Matthew Killingsworth und Daniel Gilbert, 2010). · Rosa Elefant: Daniel Wegners „weißer Bär“ (1987), Unterdrückung macht Gedanken häufiger. · Gedanken-Zug: Defusion aus der Akzeptanz- und Commitment-Therapie (Steven Hayes; vergleichbar „Blätter auf dem Fluss“). · Denkfallen: kognitive Verzerrungen nach Aaron T. Beck und David Burns, jugendgerecht vereinfacht.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Gedanke, Gefühl, Handlung <span>Doppelstunde · Heft S. 7–10</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass derselbe Anlass mit verschiedenen Gedanken zu verschiedenen Gefühlen und Handlungen führt, und dass Vorstellungen direkt auf den Körper wirken.</p>
  <h3>Material</h3><ul><li>Heft S. 7–10</li><li>Drei geheime Gedanken-Karten und Situationskarten (Kartenbogen S. 3), drei Bodenblätter A, B, C (S. 4–6) pro Gruppe</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–28', `<b>2.1 Eine Situation, drei Gedanken.</b> Situation vorlesen. Drei Freiwillige spielen nacheinander mit ihrer geheimen Karte, die Klasse rät. Danach kreisen alle im Heft ein.`, 'Gedanken-Karten, Heft S. 8'],
    ['28–53', `<b>2.2 Die Gedanken-Kette.</b> Sie gehen die Kette einmal mit dem Beispiel vor. Dann Gruppen mit Bodenblättern und Situationskarten: Kette gehen, Gedanken tauschen, Ende vergleichen. Zum Schluss die zwei Ketten im Heft.`, 'Bodenblätter, Situationskarten, Heft S. 9'],
    ['53–65', `<b>2.3 Zitronen-Experiment.</b> Vorhersage, dann lesen Sie den Text unten langsam vor; danach ankreuzen und kurz austauschen.`, 'Text unten, Heft S. 10'],
    ['65–80', `<b>2.4 Atemzüge zählen.</b> Fünf Minuten, Sie geben Start und Ende. Danach Striche zählen. ${sag('Abschweifen ist kein Fehler. Das Zurückkommen ist die Übung.')}`, 'Heft S. 10'],
    ['80–92', `<b>Zusammenfassung.</b> Sie zeichnen das ABC an die Tafel und tragen ein Beispiel aus der Klasse ein.`, 'Tafel'],
    ['92–100', `<b>Kapitel-Check.</b>`, 'Heft S. 10'],
  ])}
  <div class="box"><b>Zitronen-Experiment zum Vorlesen</b> <span class="leise">(langsam)</span><br>Schließ die Augen. Stell dir vor, du hältst eine Zitrone in der Hand. Sie ist kühl und schwer, die Schale leuchtend gelb und ein bisschen wachsig … · Du legst sie auf ein Brett und schneidest sie mit einem Messer in der Mitte durch. Saft läuft auf das Brett … · Du riechst den frischen, sauren Duft … · Jetzt nimmst du eine Hälfte, führst sie langsam zum Mund … und beißt kräftig hinein. Der saure Saft füllt deinen ganzen Mund … · Öffne die Augen. Was ist in deinem Mund passiert?</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Bei der Gedanken-Kette nur eine Situation pro Gruppe.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Szenen und Gedanken-Kette: ABC-Modell nach Albert Ellis, Grundlage der kognitiven Verhaltenstherapie; die Bodenblätter machen die Kette körperlich erfahrbar. · Zitronen-Experiment: bekannte Vorstellungsübung, die zeigt, dass Vorstellungen körperliche Reaktionen auslösen. · Atemzüge zählen: klassische Achtsamkeitsübung zur Aufmerksamkeitslenkung.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Gedanken prüfen <span>Doppelstunde · Heft S. 11–14</span></h2>
  <p><b>Ziel:</b> Die Schüler prüfen belastende Gedanken anhand von Beweisen, unterscheiden schwarzseherische, schönfärberische und realistische Sichtweisen und trennen Fakten von Bewertungen.</p>
  <h3>Material</h3><ul><li>Heft S. 11–14, Scheren</li><li>Fall- und Rollenkarten (Kartenbogen S. 7), 1 Satz pro Dreiergruppe; drei Brillen (S. 8), auf Karton</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 11.`, 'Heft S. 11'],
    ['3–38', `<b>3.1 Gedanken vor Gericht.</b> Erster Fall gemeinsam im Heft (12 Minuten; Lösung: dafür 1 und 5; dagegen 2, 4 und 6; kein Beweis 3, 7 und 8; faires Urteil Satz 3). Dann Dreiergruppen mit Fall-Karten und wechselnden Rollen. ${sag('Ein Gefühl ist kein Beweis. Ein Fakt schon.')}`, 'Fall- und Rollenkarten, Heft S. 12'],
    ['38–58', `<b>3.2 Gedanken-Brillen.</b> Sie halten die drei Brillen hoch und sprechen je einen Gedanken zu einer Situation. Dann Paare im Heft; zum Schluss zwei, drei Lösungen vergleichen.`, 'Brillen, Heft S. 13'],
    ['58–73', `<b>3.3 Fakt oder Gedanke?</b> Raumseiten markieren, Sie lesen die zehn Sätze unten vor; alle laufen auf eine Seite; kurz auflösen.`, 'Liste unten, Heft S. 14'],
    ['73–92', `<b>3.4 Mein Gedanken-Check.</b> Karte gestalten und ausschneiden.`, 'Scheren, Buntstifte, Heft S. 14'],
    ['92–100', `<b>Kapitel-Check.</b>`, 'Heft S. 14'],
  ])}
  <h3>Sätze für „Fakt oder Gedanke?“</h3>
  <ol class="saetze">${FAKT_GEDANKE.map(([t, l]) => `<li>${esc(t)} <span class="leise">(${l === 'F' ? 'Fakt' : 'Gedanke'})</span></li>`).join('')}</ol>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Bei Fakt oder Gedanke nur fünf Sätze; den Gedanken-Check zu Hause gestalten.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Gedanken vor Gericht: Prüfen von Beweisen für und gegen einen Gedanken, ein Kernstück der kognitiven Verhaltenstherapie; die Gerichtsform ist angelehnt an die „Trial-Based Cognitive Therapy“ (Irismar de Oliveira). · Brillen: Metapher für Sichtweisen; Ziel ist nicht positives Denken, sondern realistisches. · Fakt oder Gedanke: Unterscheidung von Beobachtung und Bewertung, auch zentral in der Gewaltfreien Kommunikation.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Mein innerer Trainer <span>Doppelstunde · Heft S. 15–19</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen abwertendes Selbstgespräch, üben eine ehrliche, ermutigende innere Stimme und erleben Selbstmitgefühl als Stärke.</p>
  <h3>Material</h3><ul><li>Heft S. 15–19, Buntstifte</li><li>Pro Dreiergruppe zwei Stühle und Kritiker-Karten (Kartenbogen S. 9)</li><li>Stoppuhren oder Handy-Uhren für das Experiment (Paare zählen auch laut)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 15.`, 'Heft S. 15'],
    ['3–18', `<b>4.1 Kritiker oder Trainer?</b> Paare kreuzen an, dann kurz vergleichen. ${sag('Ein Trainer ist ehrlich und trotzdem auf deiner Seite.')}`, 'Heft S. 16'],
    ['18–43', `<b>4.2 Zwei Stühle.</b> Sie spielen es einmal vor. Dann Dreiergruppen, jeder einmal auf beiden Stühlen.`, 'Stühle, Kritiker-Karten, Heft S. 17'],
    ['43–63', `<b>4.3 Der Freundes-Test.</b> Allein ankreuzen, Handzeichen: Wer ist mit sich strenger? Dann leiten Sie die freundliche Hand an (eine Minute).`, 'Heft S. 18'],
    ['63–78', `<b>4.4 Selbstgespräch-Experiment.</b> Paare, drei Runden Einbeinstand mit geschlossenen Augen; der Partner zählt und sichert. Ergebnisse kurz sammeln.`, 'Uhren, Heft S. 19'],
    ['78–93', `<b>Meine Trainer-Karte.</b> Satz wählen oder erfinden, Karte gestalten.`, 'Buntstifte, Heft S. 19'],
    ['93–100', `<b>Kapitel-Check.</b>`, 'Heft S. 19'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Einbeinstand auf genug Platz achten; der Partner steht bereit, um aufzufangen. Die Ergebnisse des Experiments schwanken stark; es geht ums Ausprobieren, nicht um einen Beweis. Bei sehr harten Kritiker-Sätzen eines Schülers über sich selbst später nachfragen.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Bei den zwei Stühlen nur zwei Runden pro Gruppe; das Selbstgespräch-Experiment mit zwei Runden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Innerer Kritiker und Trainer: Selbstinstruktion (Donald Meichenbaum) und hilfreiches Selbstgespräch im Sport. · Zwei Stühle: vereinfachte Stuhlarbeit aus Gestalt- und Schematherapie. · Freundes-Test und freundliche Hand: Selbstmitgefühl nach Kristin Neff („Self-Compassion Break“). · Selbstgespräch mit Namen: distanziertes Selbstgespräch (Ethan Kross u. a., 2014) kann in Stresssituationen beruhigen.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-04-Gedanken-Heft', 'Kompass #04 Gedanken · Heft', HEFT_CSS + GED_CSS, heft()],
  ['Kompass-04-Gedanken-Karten', 'Kompass #04 Gedanken · Karten', KARTEN_CSS, karten()],
  ['Kompass-04-Gedanken-Lehrer', 'Kompass #04 Gedanken · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #04 · Gedanken · für Lehrpersonen')],
]);
