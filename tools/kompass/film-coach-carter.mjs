// KOMPASS EXTRA „Film: Coach Carter“ (15.12.2026, dritte Fassung: nach dem Muster des Creed-Blatts, ruhiger und persönlicher):
// Arbeitsblatt zum Film „Coach Carter“ (2005, FSK 12) zu Heft #01 „Ich“, Kapitel 1 „Wer bin ich?“ (das Bild, das andere von mir haben)
// und Kapitel 3 „Was kann ich?“ (Talent und Disziplin). Für Gruppen mit Aufmerksamkeitsproblemen: Film in drei Etappen, Stichworte statt Sätze.
// Drei Seiten in einer PDF: S. 1 Hinweise für die Lehrperson, S. 2–3 Arbeitsblatt
// (vor dem Film · vier Szenen · Talent oder Disziplin? · meine tiefste Angst · mein Training). Nur Deutsch.
//   node tools/kompass/film-coach-carter.mjs [<zielordner>]        (Standard: offline/kompass)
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
const THEMA = 'Ich · Film: Coach Carter';
const { seite } = rahmen({ nr: '01', thema: THEMA, KAP, peep, fussText: 'Du entscheidest, was du aufschreibst.' });
const { lseite } = lehrerRahmen({ nr: '01', thema: THEMA, KAP, kopfText: 'für Lehrpersonen' });

// Vier Szenen zum Beobachten (Reihenfolge wie im Film)
const SZENEN = [
  ['Die Liegestütze', 'Cruz will zurück ins Team, muss aber Hunderte Liegestütze schaffen. Er schafft es nicht allein. Da machen die anderen für ihn weiter. Warum?'],
  ['Die Halle ist zu', 'Das Team hat kein Spiel verloren. Trotzdem schließt Carter die Halle ab, weil die Noten schlecht sind. Warum ist ihm das wichtiger als Siege?'],
  ['„Hilf mir“', 'Nach einem schlimmen Erlebnis steht Cruz nachts vor Carters Tür und bittet um Hilfe. Warum geht er gerade zu Carter?'],
  ['Die tiefste Angst', 'Carter hat Cruz gefragt: „Was ist deine tiefste Angst?“ Am Ende antwortet Cruz. Was meint er?'],
];
const STIMMEN = ['„Wenn ich mich anstrenge und es klappt nicht, stehe ich blöd da.“', '„Dann halten mich alle für einen Streber.“', '„Lieber gar nicht versuchen als verlieren.“', '„Bei uns schafft das sowieso keiner.“', '„Wenn ich gut bin, erwarten alle mehr von mir.“'];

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
  s.push(seite(1, `
    <div class="film-kopf"><div><h1>Coach Carter</h1><div class="unter">Film, 2005 · ab 12 · nach einer wahren Geschichte</div>
      <p>Richmond, USA. Kaum jemand erwartet etwas von den Jugendlichen dort. Ken Carter wird Basketball-Trainer an seiner alten Schule. Er sieht in den Spielern mehr als alle anderen und verlangt mehr, als sie selbst glauben.</p></div>
      ${peep('k3-team', 40)}</div>
    ${ueb('F.1', 'Vor dem Film: das Bild, das andere von mir haben', meta(['uhr', '5 Min'], ['allein', 'allein']))}
    <p>Manche Leute haben schon ein Bild von dir, bevor sie dich richtig kennen: wegen deiner Noten, deiner Familie, deines Viertels oder weil du einmal Ärger hattest.</p>
    <div class="zeile2">Was andere manchmal über mich denken, das nicht stimmt:<span class="l"></span></div>
    <div class="zeile2"><span class="l"></span></div>
    ${ueb('F.2', 'Während des Films: Achte auf diese vier Szenen', meta(['uhr', 'im Film'], ['stift', 'Stichworte']))}
    ${teil(1, 'Schreib nur Stichworte. Du kannst auch nach dem Film weiterschreiben.')}
    <div class="szenen">${SZENEN.map(([t, f], i) => `<div class="szene"><span class="n">${i + 1}</span><div><b>${esc(t)}.</b> ${esc(f)}${zeilen(2, 6.6)}</div></div>`).join('')}</div>
  `));
  s.push(seite(3, `
    ${ueb('F.3', 'Talent oder Disziplin?', meta(['uhr', '5 Min'], ['paar', 'zu zweit']))}
    <p>Das Team hat am Anfang viel <b>Talent</b>. Was fehlt ihm? Und was hat es am Ende so weit gebracht? Mach ein Kreuz auf dem Balken.</p>
    <div class="regler"><span>nur Talent</span><div class="bahn">${[25, 50, 75].map((x) => `<i style="left:${x}%"></i>`).join('')}</div><span>nur Disziplin</span></div>
    <div class="zeile2">Das hat Carter dem Team beigebracht:<span class="l"></span></div>
    ${zeilen(1)}
    ${wissen('Talent bringt dich ins Spiel. Disziplin hält dich drin: üben, auch wenn du keine Lust hast, und dranbleiben, auch wenn es nicht sofort klappt.')}
    ${ueb('F.4', 'Meine tiefste Angst', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="zitat">Cruz sagt: „Unsere tiefste Angst ist nicht, dass wir nicht genügen. Unsere tiefste Angst ist, dass wir unglaublich stark sind.“</p>
    ${teil(1, 'Was hält dich manchmal davon ab, alles zu geben? Kreuz an oder schreib einen eigenen Satz.')}
    <div class="stimmen">${STIMMEN.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}<span><i></i>eigener: ________________</span></div>
    ${teil(2, 'Was würde Coach Carter dir darauf antworten? Kurz und klar, so wie er redet.')}
    <div class="spiegel"><div class="gegner"><b>Meine Angst sagt:</b>${zeilen(2, 7.5)}</div><div class="ich"><b>Coach Carter sagt:</b>${zeilen(2, 7.5)}</div></div>
    <div class="plan"><h3>${ic('stern')} Mein Training</h3>
      <div class="zeile2">Darin will ich besser werden:<span class="l"></span></div>
      <div class="zeile2">Das übe ich diese Woche, klein und genau:<span class="l"></span></div>
      <div class="zeile2">Mein „Coach“, wer mir dabei hilft:<span class="l"></span></div></div>
  `));
  return s.join('\n');
}

function lehrer() {
  return lseite(3, `
    <div class="l-deckel"><span class="kicker">Kompass · Extra zu Heft #01 „Ich“ · Film</span><h1>Coach Carter (2005) · Arbeitsblatt</h1>
      <p>Spielfilm nach einer wahren Geschichte, FSK 12, ca. 136 Minuten. Passt zu Kapitel 1 „Wer bin ich?“ (das Bild, das andere von mir haben) und Kapitel 3 „Was kann ich?“ (Talent und Disziplin). Das Arbeitsblatt hat zwei Seiten: vor und während des Films (F.1, F.2), danach (F.3, F.4). Für Gruppen mit Aufmerksamkeitsproblemen läuft der Film in drei Etappen.</p></div>
    ${lbox('Ablauf (zwei Doppelstunden oder drei Einzelstunden)', lablauf([
      ['5 Min', `Einstieg F.1. ${lsag('Kennt ihr das: Leute haben schon ein Bild von euch, bevor sie euch kennen?')} Nur wer will, liest vor.`, 'S. 1'],
      ['Etappe 1', 'Vor dem Start die vier Szenen aus F.2 kurz vorlesen. Film bis nach Szene 1 (Liegestütze, etwa 40 Min).', 'S. 1'],
      ['3 Min', 'Stopp: Stichworte zu Szene 1. Kurze Bewegungspause.', 'S. 1'],
      ['Etappe 2', 'Bis nach Szene 2 (Carter schließt die Halle ab, etwa 45 Min). Stopp: Stichworte.', 'S. 1'],
      ['Etappe 3', 'Bis zum Ende (Szenen 3 und 4, etwa 50 Min).', 'S. 1'],
      ['10 Min', 'F.2 besprechen, dann F.3 zu zweit: Wo habt ihr das Kreuz gemacht? Warum?', 'S. 2'],
      ['15 Min', 'F.4 allein. Danach freiwillig: einen Satz von „Coach Carter“ laut sagen. Zum Schluss „Mein Training“ ausfüllen; nach einer Woche nachfragen.', 'S. 2'],
    ]))}
    ${lbox('Wenn die Zeit nur für Ausschnitte reicht', [
      '<b>Anfang:</b> Carter kommt ins Team, Cruz legt sich mit ihm an und geht.',
      '<b>Szene 1:</b> Cruz kommt zurück, das Team macht die Liegestütze für ihn mit.',
      '<b>Szene 2:</b> Carter schließt die Halle ab; die Versammlung mit den wütenden Eltern.',
      '<b>Szenen 3 und 4:</b> Cruz bei Carter vor der Tür; Cruz’ Antwort zur „tiefsten Angst“ in der Halle; das letzte Spiel.',
      'Die genauen Zeiten bitte vorher in Ihrer Fassung suchen; sie hängen vom Anbieter ab.',
    ])}
    ${lbox('Achtung', [
      'Derbe Sprache; unter den Spielern fällt oft das N-Wort. Vorher einordnen: Im Film reden die Jugendlichen so untereinander, in der Klasse ist es tabu.',
      'Eine Party mit Alkohol, Cruz verkauft Drogen, sein Cousin wird erschossen (Szene 3). Für Jugendliche mit Gewalt oder Verlust im Umfeld vorher kurz ansagen, Rückzug erlauben.',
      'Nebenhandlung: Ein Spieler wird Vater, seine Freundin entscheidet sich für einen Schwangerschaftsabbruch. Diese Szenen bei Bedarf überspringen.',
      'Alles auf dem Blatt ist freiwillig. Niemand muss vorlesen, was andere über ihn denken oder wovor er Angst hat.',
    ])}
    ${lbox('Brücken ins Heft', [
      '#01 Kapitel 1 (Dies oder das, Identitätsmolekül): Das Bild der anderen und wer ich wirklich bin.',
      '#01 Kapitel 3 (Lernkurve und Trainingsplan): „Mein Training“ in F.4 ist eine Kurzform davon.',
      '#04 Gedanken („Mein innerer Trainer“): Die Angst-Stimme ist der innere Kritiker; Carter ist der innere Trainer.',
    ])}
    <div style="flex:1"></div>
    <p style="font-size:8.5pt;color:var(--leise)">Film: „Coach Carter“, Regie Thomas Carter, 2005. Das Zitat von Cruz stammt von Marianne Williamson und ist frei übersetzt.</p>
  `);
}

await ausgeben(ZIEL, [
  ['Kompass-Extra-Film-Coach-Carter', 'Kompass Extra · Film: Coach Carter', HEFT_CSS + LEHRERHEFT_CSS + CSS, lehrer() + blatt()],
]);
