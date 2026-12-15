// KOMPASS EXTRA „Film: Hustle“ (15.12.2026): Arbeitsblatt zum Film „Hustle“ (2022, Netflix, ab 12) zu Heft #01 „Ich“, Kapitel 3 „Was kann ich?“
// (Talent und Disziplin), mit Brücke zu #06 Ärger (ruhig bleiben, wenn jemand provoziert). Im selben Stil wie das Blatt zu „Coach Carter“.
// Drei Seiten in einer PDF: S. 1 Hinweise für die Lehrperson, S. 2–3 Arbeitsblatt
// (mein Knopf · vier Szenen · Talent oder Disziplin? · der Gegner im Kopf · mein Training). Nur Deutsch.
//   node tools/kompass/film-hustle.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, peepsLaden, ic, meta, zeilen, wissen, ueb, teil, rahmen, HEFT_CSS, ausgeben, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox } from './basis.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-ich.json');
const KAP = kapitel({
  1: ['Wer bin ich?', 'Identität und Persönlichkeit'],
  2: ['Was brauche ich?', 'Bedürfnisse und Energie'],
  3: ['Was kann ich?', 'Talent und Disziplin'],
  4: ['Was ist mir wichtig?', 'Werte und Ziele'],
});
const THEMA = 'Ich · Film: Hustle';
const { seite } = rahmen({ nr: '01', thema: THEMA, KAP, peep, fussText: 'Du entscheidest, was du aufschreibst.' });
const { lseite } = lehrerRahmen({ nr: '01', thema: THEMA, KAP, kopfText: 'für Lehrpersonen' });

// Vier Szenen zum Beobachten (Reihenfolge wie im Film)
const SZENEN = [
  ['Der Fund', 'Bo spielt in Arbeitsschuhen Streetball und ist besser als alle anderen. Stanley sieht ihm zu. Was sieht Stanley in Bo, was andere nicht sehen?'],
  ['Der Hügel', 'Jeden Morgen muss Bo einen steilen Hügel hochrennen. Beim Training provoziert Stanley ihn sogar absichtlich mit gemeinen Sprüchen. Warum?'],
  ['Der Ausraster', 'Beim wichtigen Probe-Spiel macht ein Gegner Sprüche über Bos Familie. Bo verliert die Nerven. Was passiert in ihm?'],
  ['Die zweite Chance', 'Bo spielt noch einmal gegen denselben Gegner. Der provoziert wieder. Was macht Bo diesmal anders?'],
];
const STIMMEN = ['„Du kannst gar nichts.“', 'Sprüche über meine Familie', '„Du traust dich eh nicht.“', 'Lachen, wenn mir etwas misslingt', '„Ohne die anderen bist du nichts.“'];

const CSS = `
.film-kopf { display: grid; grid-template-columns: 1fr 36mm; gap: 4mm; align-items: center; background: var(--kz); border-radius: 4mm; padding: 4mm 5mm; }
.film-kopf h1 { font-size: 23pt; color: var(--k); }
.film-kopf .unter { font-size: 10.5pt; color: var(--leise); margin-top: 1mm; }
.film-kopf p { margin-top: 2mm; }
.szenen { display: grid; gap: 2mm; }
.szene { display: grid; grid-template-columns: 9mm 1fr; gap: 3mm; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 2.6mm 3.4mm; }
.szene .n { width: 9mm; height: 9mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 12pt 'Bricolage', sans-serif; }
.szene b { color: var(--k); }
.szene .zeilen { margin-top: 1mm; }
.regler { display: grid; grid-template-columns: 28mm 1fr 28mm; align-items: center; gap: 3mm; margin: 1mm 0 1mm; font-weight: 700; }
.regler span:last-child { text-align: right; }
.regler .bahn { height: 7mm; border-radius: 3.5mm; background: linear-gradient(90deg, var(--kz), var(--km)); position: relative; }
.regler .bahn i { position: absolute; top: 50%; width: 0.4mm; height: 4mm; background: var(--k); transform: translateY(-50%); opacity: .45; }
.stimmen { display: flex; flex-wrap: wrap; gap: 2mm; }
.stimmen span { display: inline-flex; align-items: center; gap: 1.6mm; border: 0.35mm solid var(--km); border-radius: 99px; padding: 1.2mm 3mm; font-size: 10.3pt; }
.stimmen i { width: 3.6mm; height: 3.6mm; border: 0.35mm solid var(--k); border-radius: 0.8mm; flex: none; }
.spiegel { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.spiegel > div { border-radius: 3mm; padding: 3mm 3.6mm; }
.spiegel .gegner { background: var(--sanft); }
.spiegel .ich { background: var(--kz); }
.spiegel b { display: block; margin-bottom: 1mm; color: var(--k); }
.plan { border: 0.5mm solid var(--k); border-radius: 4mm; padding: 3.4mm 4.4mm; display: grid; gap: 1.6mm; }
.plan h3 { color: var(--k); font-size: 13pt; }
.zeile2 { display: flex; align-items: flex-end; gap: 2mm; font-weight: 700; }
.zeile2 .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 8mm; }
.zitat { font-style: italic; border-left: 1.2mm solid var(--k); padding: 1mm 0 1mm 3.4mm; }
`;

function blatt() {
  const s = [];
  s.push(seite(3, `
    <div class="film-kopf"><div><h1>Hustle</h1><div class="unter">Film, 2022 · ab 12 · Netflix</div>
      <p>Bo Cruz arbeitet in Spanien auf dem Bau und spielt nebenbei Streetball. Der Talentscout Stanley entdeckt ihn und will ihn in die NBA bringen. Bo hat riesiges Talent. Aber er hat auch einen Gegner, den man nicht sieht.</p></div>
      ${peep('k3-geschafft', 40)}</div>
    ${ueb('F.1', 'Vor dem Film: mein Knopf', meta(['uhr', '5 Min'], ['allein', 'allein']))}
    <p>Fast jeder hat einen „Knopf“: einen Spruch oder eine Situation, bei der er sofort hochgeht. Wer den Knopf kennt, kann ihn drücken.</p>
    <div class="zeile2">Bei mir drückt man den Knopf zum Beispiel mit:<span class="l"></span></div>
    <div class="zeile2"><span class="l"></span></div>
    ${ueb('F.2', 'Während des Films: Achte auf diese vier Szenen', meta(['uhr', 'im Film'], ['stift', 'Stichworte']))}
    ${teil(1, 'Schreib nur Stichworte. Du kannst auch nach dem Film weiterschreiben.')}
    <div class="szenen">${SZENEN.map(([t, f], i) => `<div class="szene"><span class="n">${i + 1}</span><div><b>${esc(t)}.</b> ${esc(f)}${zeilen(2, 6.6)}</div></div>`).join('')}</div>
  `));
  s.push(seite(3, `
    ${ueb('F.3', 'Talent oder Disziplin?', meta(['uhr', '5 Min'], ['paar', 'zu zweit']))}
    <p>Bo hat am Anfang viel <b>Talent</b>. Was fehlt ihm? Und was hat ihn am Ende so weit gebracht? Mach ein Kreuz auf dem Balken.</p>
    <div class="regler"><span>nur Talent</span><div class="bahn">${[25, 50, 75].map((x) => `<i style="left:${x}%"></i>`).join('')}</div><span>nur Disziplin</span></div>
    <div class="zeile2">Das hat Stanley Bo beigebracht:<span class="l"></span></div>
    ${zeilen(1)}
    ${wissen('Wer dich provoziert, will, dass du die Kontrolle verlierst. Wenn du ruhig bleibst, behältst du das Spiel in der Hand. Das kann man trainieren wie einen Wurf.')}
    ${ueb('F.4', 'Der Gegner im Kopf', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="zitat">Bos größter Gegner steht nicht auf dem Feld. Es ist die Wut, wenn jemand seinen Knopf drückt.</p>
    ${teil(1, 'Was bringt dich am schnellsten auf 180? Kreuz an oder schreib einen eigenen Satz.')}
    <div class="stimmen">${STIMMEN.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}<span><i></i>eigener: ________________</span></div>
    ${teil(2, 'Wie bleibst du ruhig, so wie Bo am Ende? Schreib auf, was du dann denkst oder tust.')}
    <div class="spiegel"><div class="gegner"><b>Jemand drückt meinen Knopf:</b>${zeilen(2, 7.5)}</div><div class="ich"><b>Ich bleibe ruhig und …</b>${zeilen(2, 7.5)}</div></div>
    <div class="plan"><h3>${ic('stern')} Mein Training</h3>
      <div class="zeile2">Darin will ich besser werden:<span class="l"></span></div>
      <div class="zeile2">Das übe ich diese Woche, klein und genau:<span class="l"></span></div>
      <div class="zeile2">Mein „Stanley“, wer mir dabei hilft:<span class="l"></span></div></div>
  `));
  return s.join('\n');
}

function lehrer() {
  return lseite(3, `
    <div class="l-deckel"><span class="kicker">Kompass · Extra zu Heft #01 „Ich“ · Film</span><h1>Hustle (2022) · Arbeitsblatt</h1>
      <p>Netflix-Film, ab 12, ca. 117 Minuten, mit Adam Sandler und Juancho Hernangómez sowie vielen echten NBA-Spielern. Passt zu Kapitel 3 „Was kann ich?“ (Talent und Disziplin) und zu #06 Ärger (ruhig bleiben, wenn jemand provoziert). Das Blatt hat zwei Seiten: vor und während des Films (F.1, F.2), danach (F.3, F.4). Für Gruppen mit Aufmerksamkeitsproblemen läuft der Film in drei Etappen.</p></div>
    ${lbox('Ablauf (zwei Doppelstunden oder drei Einzelstunden)', lablauf([
      ['5 Min', `Einstieg F.1. ${lsag('Jeder hat einen Knopf. Was passiert, wenn jemand ihn drückt?')} Nur wer will, liest vor. Keine Namen von Mitschülern.`, 'S. 1'],
      ['Etappe 1', 'Vor dem Start die vier Szenen aus F.2 kurz vorlesen. Film bis Bo in Philadelphia mit dem Training anfängt (Szene 1, etwa 35 Min).', 'S. 1'],
      ['3 Min', 'Stopp: Stichworte zu Szene 1. Kurze Bewegungspause.', 'S. 1'],
      ['Etappe 2', 'Bis nach dem Ausraster beim Probe-Spiel (Szenen 2 und 3, etwa 40 Min). Stopp: Stichworte.', 'S. 1'],
      ['Etappe 3', 'Bis zum Ende (Szene 4, etwa 40 Min).', 'S. 1'],
      ['10 Min', 'F.2 besprechen, dann F.3 zu zweit: Wo habt ihr das Kreuz gemacht? Warum?', 'S. 2'],
      ['15 Min', 'F.4 allein. Danach freiwillig: eine Ruhe-Strategie vorlesen und an der Tafel sammeln. Zum Schluss „Mein Training“; nach einer Woche nachfragen.', 'S. 2'],
    ]))}
    ${lbox('Wenn die Zeit nur für Ausschnitte reicht', [
      '<b>Szene 1:</b> Stanley entdeckt Bo beim Streetball in Spanien.',
      '<b>Szene 2:</b> Trainings-Montage mit dem Hügel und den absichtlichen Provokationen.',
      '<b>Szene 3:</b> Das Probe-Spiel, bei dem Bo die Nerven verliert.',
      '<b>Szene 4:</b> Das letzte Probe-Spiel gegen denselben Gegner.',
      'Die genauen Zeiten bitte vorher in Ihrer Fassung suchen.',
    ])}
    ${lbox('Achtung', [
      'Einige Flüche und harte Sprüche beim Trash Talk; sonst wenig Heikles. Vorher selbst ansehen.',
      'Bo hat früher einmal zugeschlagen; seine Vergangenheit holt ihn ein. Gut für das Gespräch: Ein Fehler macht nicht den ganzen Menschen aus.',
      '„Hustle“ ist ein Netflix-Film. Ob Sie ihn in der Schule zeigen dürfen, hängt von Ihrem Konto und den Regeln Ihrer Schule ab; bitte vorher klären.',
      'Alles auf dem Blatt ist freiwillig. Niemand muss seinen „Knopf“ vorlesen; die Gruppe soll ihn nicht als Waffe benutzen.',
    ])}
    ${lbox('Brücken ins Heft', [
      '#01 Kapitel 3 (Lernkurve und Trainingsplan): „Mein Training“ in F.4 ist eine Kurzform davon.',
      '#06 Ärger, Kapitel 2 „Stopp, bevor es knallt“: Frühwarnsignal und Raus-Plan passen genau zu Szene 3 und 4.',
      '#04 Gedanken („Mein innerer Trainer“): Stanley ist Bos innerer Trainer.',
    ])}
    <div style="flex:1"></div>
    <p style="font-size:8.5pt;color:var(--leise)">Film: „Hustle“, Regie Jeremiah Zagar, 2022, Netflix.</p>
  `);
}

await ausgeben(ZIEL, [
  ['Kompass-Extra-Film-Hustle', 'Kompass Extra · Film: Hustle', HEFT_CSS + LEHRERHEFT_CSS + CSS, lehrer() + blatt()],
]);
