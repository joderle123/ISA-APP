// KOMPASS #05 „Grenzen“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md).
//   1 Meine Grenzen spüren · 2 Nein sagen · 3 Gruppendruck · 4 Die Grenzen der anderen
//   node tools/kompass/grenzen.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-grenzen.json');
const KAP = kapitel({
  1: ['Meine Grenzen spüren', 'Nähe und Abstand'],
  2: ['Nein sagen', 'Klar und freundlich'],
  3: ['Gruppendruck', 'Bei mir bleiben'],
  4: ['Die Grenzen der anderen', 'Fragen und respektieren'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '05', thema: 'Grenzen', KAP, peep });

// ---------------------------------------------------------------- Inhalte
const STOPP_RUNDEN = [['🙂', 'Runde 1', 'Dein Partner kommt freundlich lächelnd auf dich zu.'], ['😐', 'Runde 2', 'Dein Partner kommt mit ernstem Gesicht auf dich zu, wie ein Fremder.'], ['🏃', 'Runde 3', 'Dein Partner kommt schnell auf dich zu.']];
const WER_DARF = [['🤗', 'mich umarmen'], ['✋', 'mir ein High five geben'], ['🫱', 'mir die Hand auf die Schulter legen'], ['📱', 'mein Handy nehmen'], ['📸', 'ein Foto von mir posten'], ['🚪', 'in mein Zimmer kommen'], ['💬', 'mir private Fragen stellen']];
const KREISE = [['🏠', 'Familie'], ['👫', 'Freunde'], ['🙋', 'Bekannte'], ['❓', 'Fremde']];
const BAUCH = [
  'Jemand aus der Klasse setzt sich in der Kantine ganz dicht neben dich.', 'Deine Tante will dich zur Begrüßung küssen.', 'Ein Freund nimmt dein Handy und liest deine Nachrichten.',
  'Der Trainer zeigt dir eine Übung und tippt dir dabei kurz an die Schulter.', 'Jemand Unbekanntes im Internet fragt nach deiner Adresse.', 'Deine Freundin will dich umarmen, weil du traurig bist.',
  'Ein Mitschüler kitzelt dich, obwohl du schon Stopp gesagt hast.', 'Jemand fragt: „Darf ich dein Foto in unseren Gruppenchat schicken?“',
];
const NEIN_WEISEN = [['🤫', 'leise und lächelnd'], ['😡', 'laut und wütend'], ['😐', 'ruhig und fest'], ['🤷', 'unsicher, wie eine Frage']];
const NEIN_WERKZEUGE = [
  ['🛑', 'Klares Nein', '„Nein, das will ich nicht.“'], ['💬', 'Nein mit Grund', '„Nein, ich habe gleich Training.“'], ['🔁', 'Nein mit Vorschlag', '„Nein. Aber wir können zusammen Fußball spielen.“'],
  ['📀', 'Die Schallplatte', 'Immer wieder ruhig dasselbe: „Nein. Ich mache das nicht.“'], ['🚶', 'Weggehen', 'Einfach gehen. Du musst nicht diskutieren.'], ['😄', 'Mit Humor', '„Ich? Nie im Leben!“, dann das Thema wechseln.'],
];
const NEIN_STATIONEN = [
  ['A', '📝', 'Ein Mitschüler will jeden Tag deine Hausaufgaben abschreiben.'],
  ['B', '🏃', 'Dein Freund will, dass du mit ihm die letzte Stunde schwänzt.'],
  ['C', '🔑', 'Jemand will dein Passwort, „nur ganz kurz“.'],
  ['D', '🚫', 'Deine Clique will, dass du jemanden aus der Gruppe ausschließt.'],
];
const RECHTE = [['🙅', 'Ich darf Nein sagen, auch zu Freunden.'], ['🔁', 'Ich darf meine Meinung ändern.'], ['🤐', 'Ich muss nicht erklären, warum.'], ['🙋', 'Ich darf Hilfe holen.']];

// Linien-Aufgaben: [Vergleichslinie, A, B, C, richtig, Ansage der Eingeweihten]
const LINIEN_R1 = [[40, 30, 40, 50, 'B'], [55, 55, 45, 65, 'A'], [35, 45, 25, 35, 'C']];
const LINIEN_R2 = [[50, 40, 50, 60, 'B', 'C'], [45, 45, 35, 55, 'A', 'A'], [60, 50, 70, 60, 'C', 'B']];
const DRUCK_SAETZE = ['Sei kein Feigling!', 'Alle machen das!', 'Nur dieses eine Mal.', 'Wenn du mein Freund wärst, …', 'Stell dich nicht so an.', 'Das merkt doch keiner.'];
const KONTER = ['Ein Freund würde mich nicht drängen.', 'Mutig ist, wer Nein sagen kann.', 'Ich merke es, und das reicht.', 'Einmal ist auch schon zu viel.', 'Dann mache ich halt nicht mit.', 'Ich entscheide selbst, was okay ist.'];
const AUSSTIEG = [['📱', 'Nachricht mit Codewort an meine Familie'], ['🕐', '„Ich muss los, ich werde abgeholt.“'], ['🧍', 'eine Freundin mitnehmen, die auch Nein sagt'], ['🚶', 'einfach gehen'], ['🙋', 'eine erwachsene Person fragen'], ['🔄', 'etwas anderes vorschlagen']];

const MENUE = [['👋', 'Winken'], ['🤜', 'Faust'], ['✋', 'High five'], ['🤝', 'Hand geben'], ['🙇', 'Verbeugung'], ['🕺', 'kleiner Tanz']];
const SIGNALE = [['Sie sagt klar: „Ja, gern!“', 'J'], ['Er sagt: „Ich weiß nicht …“', 'S'], ['Sie sagt nichts und schaut weg.', 'S'], ['Er lacht unsicher.', 'S'], ['Sie sagt: „Vielleicht später.“', 'S'], ['Er nickt, lächelt und sagt: „Klar!“', 'J'], ['Sie dreht sich weg.', 'S'], ['Er sagt Ja, nachdem er dreimal gedrängt wurde.', 'S']];
const SPASS = ['Ihr rauft zum Spaß, und beide lachen.', 'Einer ruft „Stopp!“, der andere macht weiter.', 'Ein Witz über jemanden, der ehrlich mitlacht.', 'Ein Witz über jemanden, der rot wird und weggeht.', 'Ein Spitzname, den die Person selbst mag.', 'Ein Spitzname, den die Person hasst.', 'Ein lustiges Video, das du selbst von dir gepostet hast.', 'Ein peinliches Video von jemand anderem, ohne zu fragen.'];
const KLAEREN = [['Dein Sitznachbar hat seine Hausaufgaben vergessen.', 'S'], ['Jemand wird jeden Tag in der Pause geschubst.', 'H'], ['Jemand isst im Unterricht ein Bonbon.', 'S'], ['Im Chat wird ein Foto verschickt, das eine Mitschülerin bloßstellt.', 'H'], ['Zwei streiten laut, vertragen sich aber gleich wieder.', 'S'], ['Ein Erwachsener schreibt einem Mitschüler komische Nachrichten und will sich heimlich treffen.', 'H'], ['Jemand schreibt bei dir ab.', 'S'], ['Eine Freundin sagt, dass sie nicht mehr leben will.', 'H']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const GRENZ_CSS = `
table.mass { width: 100%; border-collapse: collapse; flex: none; }
table.mass th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 1mm; text-align: center; }
table.mass td { border-top: 0.3mm solid var(--linie); padding: 2.2mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.mass td.r { text-align: left; } table.mass td.r b { color: var(--k); }
table.mass td i { display: inline-block; width: 16mm; height: 10mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.mass td .e { font-size: 14pt; }
.zonen { height: 32mm; flex: none; }
.zonen svg { width: 100%; height: 100%; }
table.wer { width: 100%; border-collapse: collapse; flex: none; }
table.wer th { font: 700 8.5pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.wer th .e { display: block; font-size: 14pt; }
table.wer td { border-top: 0.3mm solid var(--linie); padding: 1.7mm 1.5mm; font-size: 10.5pt; font-weight: 700; }
table.wer td.e { width: 8mm; font-size: 13pt; } table.wer td.c { width: 22mm; text-align: center; }
table.wer td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.ampel { width: 100%; border-collapse: collapse; flex: none; }
table.ampel th { font: 700 8pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.ampel td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.ampel td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.ampel td.c { width: 13mm; text-align: center; } table.ampel td.c i { display: inline-block; width: 6mm; height: 6mm; border-radius: 50%; border: 0.7mm solid; }
.nein4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.nein4 > div { border-radius: 3.5mm; padding: 3mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; background: var(--kz); }
.nein4 .e { font-size: 22pt; } .nein4 b { font-size: 10pt; } .nein4 .st { display: flex; gap: 1mm; font-size: 8.5pt; color: var(--leise); }
.nein4 .st i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1mm; display: inline-block; }
.werkzeuge { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.werkzeuge > div { border: 0.45mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; grid-template-columns: 9mm 1fr 6mm; gap: 2mm; align-items: center; }
.werkzeuge .e { font-size: 18pt; } .werkzeuge b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; } .werkzeuge span.bsp { font-size: 9.5pt; font-style: italic; }
.werkzeuge i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.st { width: 100%; border-collapse: collapse; flex: none; }
table.st th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.st td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.3pt; vertical-align: middle; }
table.st td.b { width: 9mm; font: 700 13pt 'Bricolage'; color: var(--k); text-align: center; }
table.st td.w { width: 52mm; } table.st td.w .e { font-size: 12pt; letter-spacing: 1.2mm; }
table.st td.ok { width: 20mm; text-align: center; } table.st td.ok i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.linien { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.linien > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2mm; display: grid; gap: 1mm; }
.linien svg { width: 100%; height: auto; }
.linien .abc { display: flex; justify-content: space-around; font: 700 10pt 'Bricolage'; color: var(--k); }
.linien .abc span { display: inline-flex; gap: 1mm; align-items: center; } .linien .abc i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 50%; display: inline-block; }
.gaehnen { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.gaehnen > div { border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 1.5mm; }
.menue { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.menue > div { border-radius: 3.5mm; padding: 2.5mm 1mm; display: grid; justify-items: center; gap: .6mm; background: var(--kz); font-weight: 700; font-size: 10pt; }
.menue .e { font-size: 22pt; }
table.jn { width: 100%; border-collapse: collapse; flex: none; }
table.jn th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.jn td { border-top: 0.3mm solid var(--linie); padding: 1.7mm 1.5mm; font-size: 10.5pt; }
table.jn td.c { width: 22mm; text-align: center; } table.jn td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
`;

// ---------------------------------------------------------------- Grafiken
function zonenSvg() {
  const z = [[0, 18, '#d4446c', 'ganz nah', 'bis 45 cm', 'Familie, beste Freunde'], [18, 50, '#e08a0b', 'persönlich', 'bis 1,2 m', 'Freunde'], [50, 100, '#0e8a73', 'sozial', 'bis 3,5 m', 'Bekannte, Lehrer'], [100, 176, '#2f7fbf', 'öffentlich', 'mehr als 3,5 m', 'Fremde']];
  let s = `<svg viewBox="0 0 200 40">`;
  z.forEach(([a, b, f, t, m, w]) => (s += `<rect x="${20 + a}" y="6" width="${b - a}" height="16" fill="${f}" fill-opacity=".18" stroke="${f}" stroke-width="0.6"/><text x="${20 + (a + b) / 2}" y="13" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="${f}">${t}</text><text x="${20 + (a + b) / 2}" y="19" text-anchor="middle" font-family="Atkinson" font-size="3.4" fill="#1b2233">${m}</text><text x="${20 + (a + b) / 2}" y="29" text-anchor="middle" font-family="Atkinson" font-size="3.4" fill="#5b6474">${w}</text>`));
  s += `<circle cx="12" cy="14" r="6" fill="#1f2b4d"/><text x="12" y="15.6" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4" fill="#fff">ICH</text>`;
  return s + '</svg>';
}
function linienSvg([x, a, b, c]) {
  const lin = (px, len, t, f) => `<line x1="${px}" y1="58" x2="${px}" y2="${58 - len * 0.75}" stroke="${f}" stroke-width="3" stroke-linecap="round"/><text x="${px}" y="66" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="${f}">${t}</text>`;
  return `<svg viewBox="0 0 100 70">${lin(14, x, 'X', '#1b2233')}<line x1="28" y1="6" x2="28" y2="62" stroke="#c9d0da" stroke-width="0.5" stroke-dasharray="2 2"/>${lin(48, a, 'A', '#5a4fcf')}${lin(68, b, 'B', '#5a4fcf')}${lin(88, c, 'C', '#5a4fcf')}</svg>`;
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Grenzen spüren, klar Nein sagen, bei sich bleiben und die Grenzen der anderen achten', [['u-amira', 80], ['u-tom', 82], ['u-lio', 60], ['u-jana', 80], ['u-yusuf', 82], ['u-lea', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Jeder Mensch hat eine unsichtbare Grenze um sich herum, wie eine Blase. Wie groß sie ist, hängt davon ab, wer dir nahekommt und wie. In diesem Kapitel misst du deine Blase in einem Experiment, findest heraus, wer was darf, und lernst, auf dein Bauchgefühl zu hören.', [
    ['1.1', 'Das Stopp-Experiment', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['1.2', 'Wer darf was?', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.3', 'Die Bauchgefühl-Ampel', meta(['uhr', '25 Min'], ['klasse', 'Klasse'])],
    ['1.4', 'Meine Blase', meta(['uhr', '15 Min'], ['allein', 'allein'], ['raum', 'Raum'])],
  ], 'Wie viel Nähe ist für mich okay?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Das Stopp-Experiment', meta(['uhr', '25 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Ihr steht euch zu zweit in etwa fünf Metern Abstand gegenüber. Dein Partner geht langsam auf dich zu. Sobald es dir unangenehm wird, sagst du laut und deutlich: <b>„Stopp!“</b> Dann messt ihr den Abstand in Fußlängen.</p>
    ${vorhersage('In welcher Runde sagst du am frühesten Stopp?', ['Runde 1', 'Runde 2', 'Runde 3'])}
    <table class="mass"><thead><tr><th></th><th style="text-align:left">So kommt dein Partner</th><th>Abstand in Fußlängen</th></tr></thead><tbody>
      ${STOPP_RUNDEN.map(([e, r, t]) => `<tr><td class="r"><span class="e">${e}</span> <b>${r}</b></td><td class="r">${t}</td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    ${regel('Bei „Stopp!“ bleibt dein Partner sofort stehen. Immer. Auch wenn es nur ein Spiel ist.')}
    ${teil('!', 'Die vier Zonen um dich herum')}
    <div class="zonen">${zonenSvg()}</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Fast alle sagen bei einer fremden Person früher Stopp als bei einer vertrauten. Wie groß deine Blase ist, darfst du selbst bestimmen. Und sie kann an jedem Tag ein bisschen anders sein.')}
      ${peep('k1-stopp', 54)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Wer darf was?', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <p class="lead">Kreuz an, wer was bei dir darf. Es gibt kein Richtig oder Falsch: Das bestimmst du.</p>
    <table class="wer"><thead><tr><th></th><th></th>${KREISE.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${WER_DARF.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td>${KREISE.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${aktion('paar', 'Vergleicht zu zweit', 'Zeigt euch eure Tabellen, wenn ihr wollt. Wo seid ihr verschieden? Merkt euch: Was für dich okay ist, muss für deinen Partner nicht okay sein.')}
    ${wissen('Auch Menschen aus der Familie oder enge Freunde dürfen nicht alles. Du darfst zu einer Umarmung Nein sagen, auch bei der Oma. Und du darfst deine Meinung ändern: Gestern okay heißt nicht heute okay.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k1-nah', 46), 'Umarmen? Bei meiner Mama ja. Beim Trainer lieber nicht.', 22)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Die Bauchgefühl-Ampel', meta(['uhr', '25 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Dein Bauch merkt oft zuerst, wenn etwas nicht stimmt. Eure Lehrerin oder euer Lehrer liest Situationen vor. Alle halten gleichzeitig ihre Ampelkarte hoch: <b style="color:#0e8a73">grün</b> = okay, <b style="color:#e0a400">gelb</b> = komisches Gefühl, <b style="color:#d4446c">rot</b> = Stopp!</p>
    <table class="ampel"><thead><tr><th></th><th></th><th style="color:#0e8a73">🟢</th><th style="color:#e0a400">🟡</th><th style="color:#d4446c">🔴</th></tr></thead><tbody>
      ${BAUCH.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c"><i style="border-color:#0e8a73"></i></td><td class="c"><i style="border-color:#e0a400"></i></td><td class="c"><i style="border-color:#d4446c"></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Wo spürst du ein „Gelb“ oder „Rot“ im Körper? Kreuz an.')}
    ${tickliste([['🫃', 'im Bauch'], ['💓', 'Herzklopfen'], ['🙆', 'Schultern spannen'], ['🥶', 'mir wird kalt'], ['🥵', 'mir wird heiß'], ['🧊', 'ich erstarre']], 3)}
    ${wissen('Ein komisches Gefühl ist ein Warnsignal, auch wenn du nicht erklären kannst, warum. Du musst es nicht begründen. Gelb heißt: vorsichtig sein. Rot heißt: Stopp sagen, weggehen, Hilfe holen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Meine Blase', meta(['uhr', '15 Min'], ['allein', 'allein'], ['raum', 'Raum']))}
    ${aktion('herz', 'So geht die Übung', ['Alle stehen im Raum verteilt, mit genug Platz. Füße fest auf dem Boden.', 'Streck die Arme aus und dreh dich langsam einmal im Kreis. So groß ist deine Blase.', 'Atme ruhig. Spür: Das ist dein Raum. Du bestimmst, wer hineindarf.', 'Jetzt gehst du langsam durch den Raum, ohne die Blase der anderen zu berühren. Wenn du jemandem nahekommst: kurzes Nicken, dann weiter.'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-blase', 70)}</div>
    ${teil('!', 'Meine Rechte. Mal die zwei an, die dir am wichtigsten sind.')}
    ${tickliste(RECHTE, 2)}
    ${check(['Ich spüre, wann mir jemand zu nahe kommt.', 'Ich weiß, dass ich bestimme, wer was darf.', 'Ich höre auf mein Bauchgefühl.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Nein sagen ist manchmal schwer, besonders bei Freunden. Man will niemanden enttäuschen und nicht als Spielverderber dastehen. Dabei ist ein klares Nein ein Zeichen von Stärke. In diesem Kapitel testest du, welches Nein am meisten überzeugt, lernst sechs Nein-Werkzeuge und übst sie an Stationen.', [
    ['2.1', 'Das Ja-Nein-Duell', meta(['uhr', '10 Min'], ['paar', 'zu zweit'])],
    ['2.2', 'Wie klingt ein starkes Nein?', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['2.3', 'Sechs Nein-Werkzeuge', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['2.4', 'Die Nein-Stationen', meta(['uhr', '40 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
  ], 'Wie sage ich Nein, ohne Streit?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Das Ja-Nein-Duell', meta(['uhr', '10 Min'], ['paar', 'zu zweit']))}
    ${aktion('paar', 'So geht es', ['Ihr steht euch gegenüber. Eine Person darf nur „Ja!“ sagen, die andere nur „Nein!“.', 'Versucht, euch zu überzeugen, nur mit diesem einen Wort: laut, leise, bittend, streng, lustig.', 'Nach einer Minute tauscht ihr.'])}
    ${ankreuzen('Was war schwerer?', ['Ja sagen', 'Nein sagen', 'gleich'])}
    ${ueb('2.2', 'Wie klingt ein starkes Nein?', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Vier Freiwillige sagen dasselbe Nein auf vier Arten. Die Klasse entscheidet: Welches Nein überzeugt am meisten?</p>
    ${vorhersage('Welches Nein überzeugt am meisten?', ['leise', 'laut', 'ruhig und fest', 'unsicher'])}
    <div class="nein4">${NEIN_WEISEN.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b><span class="st">überzeugt mich: <i></i></span></div>`).join('')}</div>
    ${teil('!', 'So sieht ein starkes Nein aus. Kreuz an, was du schon kannst.')}
    ${tickliste([['👀', 'Blick in die Augen'], ['🧍', 'gerade stehen'], ['🗣️', 'klare, ruhige Stimme'], ['🙅', 'kein Lächeln dabei'], ['✋', 'Hand als Stopp-Zeichen'], ['🔁', 'nicht diskutieren']], 3)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 56mm">
      ${wissen('Ein Nein wirkt vor allem durch Körper und Stimme. Wer beim Nein lächelt oder fragt, wird oft nicht ernst genommen. Wer schreit, macht Streit. Am stärksten ist ein ruhiges, festes Nein.')}
      ${peep('k2-nein', 56)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Sechs Nein-Werkzeuge', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Es gibt viele Arten, Nein zu sagen. Lies die sechs Werkzeuge. Kreuz die zwei an, die am besten zu dir passen.</p>
    <div class="werkzeuge">${NEIN_WERKZEUGE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="bsp">${esc(b)}</span></span><i></i></div>`).join('')}</div>
    ${wissen('Du schuldest niemandem eine lange Erklärung. Ein Grund kann helfen, ist aber nicht nötig. Und wenn jemand nach deinem Nein weiterdrängt, ist er derjenige, der eine Grenze überschreitet, nicht du.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k2-druck', 46), 'Komm schon, nur ganz kurz!', 22)}
      ${sprecher(peep('k2-nein', 46), 'Nein. Ich mache das nicht.', 22)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Die Nein-Stationen', meta(['uhr', '40 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">An vier Stationen liegt je eine Situation. Ihr geht zu zweit von Station zu Station. Einer drängt, der andere sagt Nein, dann tauscht ihr. Probiert an jeder Station ein anderes Werkzeug aus.</p>
    <table class="st"><thead><tr><th></th><th style="text-align:left">Situation</th><th>Mein Werkzeug: kreis ein</th><th>hat geklappt</th></tr></thead><tbody>
      ${NEIN_STATIONEN.map(([b, e, t]) => `<tr><td class="b">${b}</td><td><span style="font-size:12pt;font-family:'Noto Color Emoji'">${e}</span> ${esc(t)}</td><td class="w"><span class="e">${NEIN_WERKZEUGE.map(([x]) => x).join(' ')}</span></td><td class="ok"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${regel('Wer drängt, spielt eine Rolle und bleibt fair: nicht anfassen, nicht beleidigen. Nach drei Versuchen gibt der Dränger auf.')}
    ${ankreuzen('Wie fühlt sich Nein sagen jetzt an?', ['leichter', 'gleich', 'noch schwer'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k2-kopf', 56)}</div>
    ${check(['Ich kann ruhig und fest Nein sagen.', 'Ich kenne mindestens zwei Nein-Werkzeuge.', 'Ich weiß, dass ich mein Nein nicht erklären muss.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'In einer Gruppe will jeder dazugehören. Darum macht man manchmal Dinge, die man allein nie tun würde. Das nennt man Gruppendruck. In diesem Kapitel erlebst du in einem berühmten Experiment, wie stark eine Gruppe ziehen kann, lernst Druck-Sätze zu kontern und machst deinen Ausstiegs-Plan.', [
    ['3.1', 'Das Linien-Experiment', meta(['uhr', '30 Min'], ['klasse', 'Klasse'])],
    ['3.2', 'Druck-Sätze kontern', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Mein Ausstiegs-Plan', meta(['uhr', '20 Min'], ['allein', 'allein'])],
    ['3.4', 'Die gute Welle', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
  ], 'Was mache ich, wenn alle anderen etwas anderes wollen?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Linien-Experiment', meta(['uhr', '30 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Welche Linie, A, B oder C, ist genauso lang wie die Linie X? Eine ganz leichte Aufgabe. Oder?</p>
    ${teil(1, 'Runde 1: Jeder entscheidet allein und still. Kreuz an.')}
    <div class="linien">${LINIEN_R1.map((l, i) => `<div><b style="color:var(--k)">Aufgabe ${i + 1}</b>${linienSvg(l)}<div class="abc">${['A', 'B', 'C'].map((x) => `<span><i></i>${x}</span>`).join('')}</div></div>`).join('')}</div>
    ${teil(2, 'Runde 2: Jetzt stimmt die Klasse per Handzeichen ab, Aufgabe für Aufgabe. Erst danach kreuzt du an.')}
    <div class="linien">${LINIEN_R2.map((l, i) => `<div><b style="color:var(--k)">Aufgabe ${i + 4}</b>${linienSvg(l)}<div class="abc">${['A', 'B', 'C'].map((x) => `<span><i></i>${x}</span>`).join('')}</div></div>`).join('')}</div>
    <div class="ankreuzen umbruch"><b>Ehrlich:</b><span><i></i> Ich habe mit der Hand etwas anderes gezeigt, als ich dachte.</span><span><i></i> Ich habe gezögert.</span><span><i></i> Ich bin bei meiner Meinung geblieben.</span></div>
    ${wissen('1951 hat der Forscher Solomon Asch das mit Studenten gemacht. Ein Teil der Gruppe war eingeweiht und gab absichtlich falsche Antworten. Viele der anderen gingen mindestens einmal mit, obwohl sie es besser wussten. Wenn aber nur <b>eine</b> Person widersprach, wurde es viel leichter, bei der eigenen Meinung zu bleiben.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Druck-Sätze kontern', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Diese Sätze hört man, wenn jemand Druck macht. Verbinde jeden Druck-Satz mit einer Antwort, die passt. Übt sie dann zu zweit: Einer sagt den Druck-Satz, der andere kontert.</p>
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">😤 Druck-Satz</span>${DRUCK_SAETZE.map((t) => `<span class="vb">„${esc(t)}“<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">💪 Konter</span>${KONTER.map((t) => `<span class="vb"><i></i>„${esc(t)}“</span>`).join('')}</div>
    </div>
    ${teil('!', 'Mal den Konter an, den du dir merken willst.')}
    ${wissen('Druck-Sätze wollen, dass du dich schlecht fühlst: feige, uncool, kein richtiger Freund. Wer das durchschaut, kann ruhig bleiben. Ein kurzer, fester Satz reicht. Dann das Thema wechseln oder gehen.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Mein Ausstiegs-Plan', meta(['uhr', '20 Min'], ['allein', 'allein']))}
    <p class="lead">Manchmal ist es leichter, eine Situation zu verlassen, als zu diskutieren. Dafür hilft ein Plan, den du schon vorher hast. Kreuz an, was zu dir passt.</p>
    ${tickliste(AUSSTIEG, 2)}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('schloss')} Mein geheimes Codewort</p><p>Mach mit deiner Familie ein Codewort aus. Wenn du es per Nachricht schickst, wissen sie: Ruf mich sofort an und hol mich ab, ohne Fragen. Schreib es nur auf, wenn du willst.</p><div class="satz"><span class="e">🔐</span><span class="l"></span></div></div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k3-gruppe', 46), 'Bleib doch noch, alle bleiben!', 22)}
      ${sprecher(peep('k3-mutig', 46), 'Sorry, ich werde gleich abgeholt. Bis morgen!', 22)}
    </div>
    ${wissen('Ein Ausstieg ist kein Weglaufen, sondern klug. Und wenn du merkst, dass es jemand anderem in einer Gruppe nicht gut geht: Sei du die eine Person, die widerspricht. Das macht es für alle leichter.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Die gute Welle', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Gruppen beeinflussen uns nicht nur zum Schlechten. Testet es: Wie ansteckend ist ein Gähnen?</p>
    ${vorhersage('Wie viele in der Klasse gähnen mit?', ['niemand', 'ein paar', 'fast alle'])}
    <div class="gaehnen">
      <div style="background:var(--kz)"><b style="color:var(--k)">So geht es</b><p>Eure Lehrerin oder euer Lehrer gähnt zwei Minuten lang immer wieder sichtbar, ohne etwas zu sagen. Alle anderen arbeiten still weiter. Wer selbst gähnen muss, macht einen Strich an der Tafel.</p></div>
      <div style="background:#f3f5f8;display:grid;gap:2mm;align-content:center">${feld('Gähner in der Klasse:', '', 16)}${ankreuzen('Ich habe mitgegähnt:', ['ja', 'nein'])}</div>
    </div>
    ${wissen('Menschen ahmen andere oft ganz unbewusst nach: Gähnen, Lachen, Lautstärke, Stimmung. Das kann man auch für Gutes nutzen. Wenn einer anfängt, freundlich zu sein, ziehen andere oft mit.')}
    ${aktion('klasse', 'Die Freundlichkeits-Welle', 'Eine Person sagt einer anderen etwas Nettes. Diese gibt es an die nächste weiter, bis alle dran waren. Wie lange dauert die Welle durch die ganze Klasse?', '!')}
    <div class="ankreuzen">${feld('Unsere Welle hat', 'Sekunden gedauert.', 16)}</div>
    ${check(['Ich weiß, wie stark Gruppendruck sein kann.', 'Ich kann einen Druck-Satz kontern.', 'Ich habe einen Ausstiegs-Plan.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Grenzen gelten in beide Richtungen: Du hast welche, und die anderen auch. Man sieht sie nicht immer, darum ist eine Frage wichtig: „Ist das okay für dich?“ In diesem Kapitel übst du zu fragen, lernst, welche Signale Stopp bedeuten, findest heraus, wann Spaß kein Spaß mehr ist, und wann Hilfe holen wichtig ist.', [
    ['4.1', 'Das Begrüßungs-Menü', meta(['uhr', '12 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['4.2', 'Nur Ja heißt Ja', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Wann ist Spaß kein Spaß mehr?', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['4.4', 'Selbst klären oder Hilfe holen?', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie merke ich, was für andere okay ist?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Begrüßungs-Menü', meta(['uhr', '12 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Alle gehen durch den Raum. Wenn du jemandem begegnest, fragst du: <b>„Wie möchtest du begrüßt werden?“</b> Die andere Person zeigt auf ein Bild aus dem Menü, und genau so begrüßt ihr euch. Fünf Begrüßungen.</p>
    <div class="menue">${MENUE.map(([e, t]) => `<div><span class="e">${e}</span>${t}</div>`).join('')}</div>
    ${ueb('4.2', 'Nur Ja heißt Ja', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p>Ob eine Umarmung, ein Foto, ein Kuss: Okay ist es nur, wenn die andere Person klar Ja sagt. Was bedeuten diese Signale? Kreuzt zu zweit an.</p>
    <table class="jn"><thead><tr><th></th><th style="color:#0e8a73">✅ heißt Ja</th><th style="color:#d4446c">🛑 heißt Stopp</th></tr></thead><tbody>
      ${SIGNALE.map(([t]) => `<tr><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Schweigen, Zögern, „Vielleicht“ oder ein Ja nach Drängen sind <b>kein</b> Ja. Und ein Ja darf jederzeit zurückgenommen werden. Im Zweifel: fragen, und ein Nein ohne Beleidigtsein annehmen.')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Wann ist Spaß kein Spaß mehr?', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Raufen, Witze, Spitznamen, Videos: Was für den einen Spaß ist, kann für den anderen wehtun. Eure Lehrerin oder euer Lehrer liest die Situationen vor. Stellt euch an die passende Wand: <b>Spaß</b> oder <b>kein Spaß mehr</b>. Kreuz dann an.</p>
    <table class="jn"><thead><tr><th></th><th style="color:#0e8a73">😄 Spaß</th><th style="color:#d4446c">😣 kein Spaß mehr</th></tr></thead><tbody>
      ${SPASS.map((t) => `<tr><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Spaß ist nur Spaß, wenn <b>alle</b> lachen. Sobald einer Stopp sagt, rot wird, weggeht oder nicht mehr mitlacht, ist die Grenze erreicht. Dann hört man auf und fragt: „Alles okay?“')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k4-nein', 44), 'Hör auf. Das ist nicht mehr lustig.', 22)}
      ${sprecher(peep('k4-frage', 44), 'Okay, sorry. Alles gut bei dir?', 22)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Selbst klären oder Hilfe holen?', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Viele sagen: „Ich will nicht petzen.“ Aber Hilfe holen ist kein Petzen. Petzen will jemandem schaden. Hilfe holen schützt jemanden. Sortiert in der Gruppe und kreuzt an.</p>
    <table class="jn"><thead><tr><th></th><th style="color:#2f7fbf">🤝 kann ich selbst klären</th><th style="color:#d4446c">🙋 Hilfe holen!</th></tr></thead><tbody>
      ${KLAEREN.map(([t]) => `<tr><td>${esc(t)}</td><td class="c" style="color:#2f7fbf"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Wenn jemand verletzt, bedroht oder bloßgestellt wird, oder wenn jemand nicht mehr leben will, holst du sofort Hilfe bei einer erwachsenen Person, der du vertraust: Lehrerin, Lehrer, SePAS, Eltern. Das ist mutig, nicht verräterisch.')}
    ${aktion('herz', 'Ja und Nein im Körper', 'Augen zu. Sag in Gedanken „Ja“ zu etwas, das du magst, dann „Nein“ zu etwas, das du nicht willst. Wo spürst du den Unterschied im Körper?')}
    ${check(['Ich frage, bevor ich jemandem nahekomme.', 'Ich weiß, dass nur ein klares Ja ein Ja ist.', 'Ich weiß, wann ich Hilfe holen muss.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  b.push(`<section class="pm"><h1 style="margin-top:4mm">Ampelkarten</h1><p class="hinweis">Übung 1.3 · ein Satz pro Schüler · auf festem Papier ausschneiden</p><div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:4mm">${[['#0e8a73', 'okay'], ['#e0a400', 'komisch'], ['#d4446c', 'Stopp']].map(([f, t]) => [0, 1, 2].map(() => `<div style="background:${f};border-radius:6mm;display:grid;place-items:center;color:#fff;font:700 22pt Bricolage">${t}</div>`).join('')).join('')}</div></section>`);
  b.push(raster('Nein-Werkzeuge und Stationen', 'Übung 2.3 und 2.4', [...NEIN_WERKZEUGE.map(([e, w, s2]) => karte('Nein-Werkzeug', vi[0], vi[1], 'Übung 2.3', { e, w, s: s2 })), ...NEIN_STATIONEN.map(([bu, e, w]) => karte('Station ' + bu, gr[0], gr[1], 'Übung 2.4', { e, w }, 'text')), leerkarte('Station', gr[0], gr[1], 'eigene Situation'), leerkarte('Station', gr[0], gr[1], 'eigene Situation')]));
  NEIN_STATIONEN.forEach(([bu, e, t]) => b.push(`<section class="ecke" style="background:#dcf2ec"><h1 style="color:#0b6b59;font-size:120pt;line-height:1">${bu}</h1><span class="e" style="font-size:70pt">${e}</span><p>${esc(t)}</p><p style="font-size:11pt;color:#5b6474">Nein-Station · Übung 2.4 · Einer drängt, einer sagt Nein, dann tauschen.</p></section>`));
  b.push(`<section class="pm"><h1 style="color:#e08a0b">Linien-Experiment: Anleitung für die Eingeweihten</h1><p class="hinweis">Übung 3.1 · nur für vier bis fünf Schüler, die Sie vor der Stunde einweihen · wieder einsammeln</p>
    <div style="flex:1;display:grid;gap:5mm;align-content:center;font-size:15pt">
      <p><b>Runde 1:</b> Ihr macht ganz normal mit.</p>
      <p><b>Runde 2:</b> Ihr meldet euch bei der Abstimmung <b>als Erste</b> und schnell, mit sicherem Gesicht:</p>
      ${LINIEN_R2.map(([, , , , richtig, ansage], i) => `<p style="font-size:20pt">Aufgabe ${i + 4}: Hand hoch bei <b style="color:#d4446c">${ansage}</b> <span style="font-size:12pt;color:#5b6474">(richtig wäre ${richtig})</span></p>`).join('')}
      <p>Danach verratet ihr nichts, bis die Lehrerin oder der Lehrer auflöst. Danke!</p></div></section>`);
  b.push(raster('Druck-Sätze und Konter', 'Übung 3.2 · 1 Satz pro Paar', [...DRUCK_SAETZE.map((w) => karte('Druck-Satz', ro[0], ro[1], 'Übung 3.2', { e: '😤', w: '„' + w + '“' }, 'text')), ...KONTER.map((w) => karte('Konter', gr[0], gr[1], 'Übung 3.2', { e: '💪', w: '„' + w + '“' }, 'text'))]));
  b.push(`<section class="pm"><h1 style="color:#0e8a73;font-size:44pt;margin-top:40mm">Spaß</h1><p class="hinweis">Übung 4.3 · an eine Wand</p><div style="flex:1"></div><h1 style="color:#d4446c;font-size:44pt;margin-bottom:40mm">kein Spaß mehr</h1><p class="hinweis">an die gegenüberliegende Wand · Blatt in der Mitte durchschneiden</p></section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('naehe', 'passt zum Stopp-Experiment (Übung 1.1)'), vid('asch', 'nach dem Linien-Experiment (Übung 3.1): das echte Experiment'), vid('tee', 'zu „Nur Ja heißt Ja“ (Übung 4.2); vorher ansehen, für ältere Klassen'), vid('mobbing', 'zu „Hilfe holen“ (Übung 4.4): Warum viele nicht eingreifen')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #05 · für Lehrpersonen</div><h1>Grenzen · vier Doppelstunden</h1>
    <p>Die Schüler spüren und benennen eigene Grenzen, üben ein klares Nein mit Körper und Stimme, erleben Gruppendruck im Experiment und lernen, die Grenzen anderer zu erfragen und zu achten. Die Übungen sind bewegt: messen, aufstellen, Ampelkarten zeigen, Stationen, Wände wählen.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Meine Grenzen spüren</b><br>Stopp-Experiment mit drei Runden · Distanzzonen · Wer darf was? · Bauchgefühl-Ampel mit Karten · Meine Blase</div>
    <div ${kap(2)}><b>2 · Nein sagen</b><br>Ja-Nein-Duell · Wie klingt ein starkes Nein? · Sechs Nein-Werkzeuge · Nein-Stationen A–D</div>
    <div ${kap(3)}><b>3 · Gruppendruck</b><br>Linien-Experiment nach Asch · Druck-Sätze kontern · Ausstiegs-Plan mit Codewort · Gähn-Experiment und Freundlichkeits-Welle</div>
    <div ${kap(4)}><b>4 · Die Grenzen der anderen</b><br>Begrüßungs-Menü · Nur Ja heißt Ja · Wann ist Spaß kein Spaß mehr? · Selbst klären oder Hilfe holen? · Ja und Nein im Körper</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Das Thema berührt Erfahrungen mit Übergriffen, Mobbing oder Gewalt. Niemand muss eigene Erlebnisse erzählen. Achten Sie auf Schüler, die bei bestimmten Situationen auffällig reagieren, und sprechen Sie sie nach der Stunde allein an. Bei Hinweisen auf Gewalt oder Missbrauch gilt das Schutzkonzept Ihrer Schule: SePAS und Direktion informieren, nichts allein ermitteln.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Meine Grenzen spüren <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass sie eine persönliche Distanzzone haben, die je nach Person verschieden groß ist, legen fest, wer was darf, und lernen, Bauchgefühl als Warnsignal ernst zu nehmen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Platz im Raum oder Flur für das Stopp-Experiment</li><li>Ampelkarten (Kartenbogen S. 1), ein Satz pro Schüler</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2.`, 'Heft S. 2'],
    ['3–28', `<b>1.1 Stopp-Experiment.</b> Paare (selbst gewählt, damit es sich sicher anfühlt), drei Runden, Abstand in Fußlängen messen; dann tauschen. Danach die Zonen erklären. ${sag('Bei Stopp bleibt man stehen. Immer.')}`, 'Raum, Heft S. 3'],
    ['28–48', `<b>1.2 Wer darf was?</b> Allein ankreuzen, freiwillig zu zweit vergleichen.`, 'Heft S. 4'],
    ['48–73', `<b>1.3 Bauchgefühl-Ampel.</b> Sie lesen die acht Situationen vor; alle zeigen gleichzeitig eine Karte. Bei geteilten Meinungen kurz fragen, warum. Situation 5 und 7 sind klar rot: deutlich benennen.`, 'Ampelkarten, Heft S. 5'],
    ['73–90', `<b>1.4 Meine Blase.</b> Sie leiten an; danach Rechte anmalen.`, 'Heft S. 6'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> „Wer darf was?“ zu Hause ankreuzen; bei der Bauchgefühl-Ampel nur fünf Situationen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Distanzzonen nach Edward T. Hall (Proxemik); die Grenzen sind kulturell und persönlich verschieden. · Wer darf was?: Körper- und Persönlichkeitsrechte als Teil der Präventionsarbeit (z. B. „Mein Körper gehört mir“). · Bauchgefühl: Körpersignale als Frühwarnsystem, zentral in Präventionsprogrammen gegen Übergriffe.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Nein sagen <span>Doppelstunde · Heft S. 7–10</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, wie Körper und Stimme ein Nein glaubwürdig machen, kennen sechs Nein-Strategien und üben sie in typischen Drucksituationen.</p>
  <h3>Material</h3><ul><li>Heft S. 7–10</li><li>Stationsplakate A–D (Kartenbogen S. 3–6) an vier Stellen im Raum; Werkzeug-Karten (S. 2)</li><li>Ein Signal zum Wechseln</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–13', `<b>2.1 Ja-Nein-Duell.</b> Paare, eine Minute, tauschen.`, 'Heft S. 8'],
    ['13–33', `<b>2.2 Wie klingt ein starkes Nein?</b> Vier Freiwillige bekommen je eine Art (leise lächelnd, laut wütend, ruhig fest, unsicher fragend) und sagen „Nein, das mache ich nicht.“ Abstimmung, dann ankreuzen. ${sag('Ruhig und fest wirkt am stärksten.')}`, 'Heft S. 8'],
    ['33–48', `<b>2.3 Sechs Nein-Werkzeuge.</b> Sie spielen jedes Werkzeug kurz vor; die Schüler kreuzen zwei an.`, 'Werkzeug-Karten, Heft S. 9'],
    ['48–88', `<b>2.4 Nein-Stationen.</b> Paare, an jeder Station 8 Minuten, Signal zum Wechseln. Sie gehen herum und achten auf faire Rollen.`, 'Stationsplakate, Heft S. 10'],
    ['88–100', `<b>Kapitel-Check.</b> Zwei Paare zeigen der Klasse ihr bestes Nein.`, 'Heft S. 10'],
  ])}
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Nur drei Nein-Stationen, dafür in Ruhe.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Selbstbehauptung und Nein-Sagen als Kernbaustein von Lebenskompetenzprogrammen (z. B. Life-Skills-Training nach Gilbert Botvin) und der Suchtprävention. · Die „kaputte Schallplatte“ ist eine klassische Technik aus dem Selbstsicherheitstraining. · Körpersprache und Stimme: nonverbale Selbstbehauptung.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Gruppendruck <span>Doppelstunde · Heft S. 11–15</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben die Wirkung von Mehrheitsdruck, erkennen typische Druck-Sätze, entwickeln Ausstiegsstrategien und erfahren, dass Gruppen auch positiv ansteckend sein können.</p>
  <h3>Material</h3><ul><li>Heft S. 11–15</li><li>Vor der Stunde: vier bis fünf Schüler einweihen (Anleitung Kartenbogen S. 7); Druck- und Konter-Karten (S. 8)</li><li>Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 11.`, 'Heft S. 11'],
    ['3–33', `<b>3.1 Linien-Experiment.</b> Runde 1 allein (Lösungen B, A, C). Runde 2: Sie fragen bei jeder Aufgabe „Wer ist für A? Für B? Für C?“; die Eingeweihten melden sich zuerst und sicher (Aufgabe 4: C, Aufgabe 5: A, Aufgabe 6: B; richtig wäre B, A, C). Dann ankreuzen. Danach lösen Sie auf und danken den Eingeweihten. ${sag('Niemand hat sich blamiert. So reagieren fast alle Menschen.')}`, 'Heft S. 12'],
    ['33–53', `<b>3.2 Druck-Sätze kontern.</b> Verbinden, dann Paare üben mit den Karten.`, 'Karten, Heft S. 13'],
    ['53–73', `<b>3.3 Ausstiegs-Plan.</b> Allein; die Idee des Codeworts erklären und anregen, es zu Hause auszumachen.`, 'Heft S. 14'],
    ['73–88', `<b>3.4 Die gute Welle.</b> Vorhersage, zwei Minuten Gähnen (Sie), Striche zählen. Dann die Freundlichkeits-Welle mit Stoppuhr.`, 'Stoppuhr, Heft S. 15'],
    ['88–100', `<b>Kapitel-Check.</b>`, 'Heft S. 15'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Linien-Experiment nur harmlose Aufgaben, sofort auflösen und betonen, dass Mitgehen normal ist. Wer die Eingeweihten durchschaut, wird gelobt. Niemand wird vor der Klasse gefragt, ob er mitgegangen ist.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Die Freundlichkeits-Welle weglassen; den Ausstiegs-Plan zu Hause fertig machen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Linien-Experiment: Solomon Asch (1951) zur Konformität; schon ein einziger Mitstreiter senkt den Druck deutlich. · Druck-Sätze und Ausstieg: Widerstandstraining gegen sozialen Druck aus der Sucht- und Gewaltprävention. · Ansteckendes Gähnen und Freundlichkeit: unbewusste Nachahmung (soziale Ansteckung).</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Die Grenzen der anderen <span>Doppelstunde · Heft S. 16–19</span></h2>
  <p><b>Ziel:</b> Die Schüler üben, vor Körperkontakt zu fragen, erkennen Signale, die Stopp bedeuten, unterscheiden Spaß von Grenzverletzung und wissen, wann sie Hilfe holen müssen.</p>
  <h3>Material</h3><ul><li>Heft S. 16–19</li><li>Wandschilder „Spaß“ und „kein Spaß mehr“ (Kartenbogen S. 9)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 16.`, 'Heft S. 16'],
    ['3–15', `<b>4.1 Begrüßungs-Menü.</b> Alle im Raum, fünf Begrüßungen. ${sag('Fragen ist nicht peinlich. Fragen ist respektvoll.')}`, 'Heft S. 17'],
    ['15–40', `<b>4.2 Nur Ja heißt Ja.</b> Paare kreuzen an; Auflösung: Ja nur bei Satz 1 und 6. Dann das Prinzip an die Tafel.`, 'Heft S. 17'],
    ['40–65', `<b>4.3 Wann ist Spaß kein Spaß mehr?</b> Wände beschriften, Situationen vorlesen, Schüler gehen an eine Wand; bei geteilten Meinungen nachfragen. Dann ankreuzen.`, 'Wandschilder, Heft S. 18'],
    ['65–90', `<b>4.4 Selbst klären oder Hilfe holen?</b> Gruppen kreuzen an, dann besprechen Sie jede Situation. Bei den Situationen 2, 4, 6 und 8 klar machen: sofort Hilfe holen. Danach die kurze Körperübung.`, 'Heft S. 19'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 19'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Situation 8 („nicht mehr leben wollen“) sachlich und ruhig besprechen: Das darf und muss man weitersagen, auch wenn man Verschwiegenheit versprochen hat. Nennen Sie konkrete Ansprechpersonen an Ihrer Schule und das Kinder- und Jugendtelefon (in Luxemburg: 116 111). Wenn ein Schüler danach Gesprächsbedarf zeigt, nehmen Sie sich Zeit.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Bei „Wann ist Spaß kein Spaß mehr?“ nur vier Situationen; bei „Selbst klären oder Hilfe holen?“ zuerst die Situationen besprechen, in denen Hilfe nötig ist.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Fragen und Einverständnis als Grundprinzip sexueller und körperlicher Selbstbestimmung („Nur Ja heißt Ja“). · Spaß und Grenzverletzung: Abgrenzung von Neckerei und Mobbing über die Reaktion der betroffenen Person. · Hilfe holen statt petzen: Bystander-Ansatz; Zuschauer greifen eher ein, wenn sie wissen, was sie tun können.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-05-Grenzen-Heft', 'Kompass #05 Grenzen · Heft', HEFT_CSS + GRENZ_CSS, heft()],
  ['Kompass-05-Grenzen-Karten', 'Kompass #05 Grenzen · Karten', KARTEN_CSS, karten()],
  ['Kompass-05-Grenzen-Lehrer', 'Kompass #05 Grenzen · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #05 · Grenzen · für Lehrpersonen')],
]);
