// KOMPASS EXTRA „Film: Coach Carter“ (15.12.2026): Arbeitsblatt zum Film „Coach Carter“ (2005, FSK 12) passend zu Heft #01 „Ich“,
// Kapitel 3 „Was kann ich?“ (Talent und Disziplin) und 4 „Was ist mir wichtig?“. Für Gruppen mit Aufmerksamkeitsproblemen:
// Film in drei Etappen mit kurzen Stopps, viel Ankreuzen, wenig Schreiben.
// Drei Seiten in einer PDF: S. 1 Hinweise für die Lehrperson, S. 2–3 Arbeitsblatt (Vertrag · drei Stopps · mein Vertrag mit mir). Nur Deutsch.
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

// Carters Vertrag (im Film: Notendurchschnitt, alle Stunden, erste Reihe, Hemd und Krawatte am Spieltag, „Sir“)
const VERTRAG = [
  'Gute Noten: Wer zu schlecht ist, spielt nicht.',
  'Jede Schulstunde besuchen. Kein Schwänzen.',
  'Im Unterricht in der ersten Reihe sitzen.',
  'Am Spieltag mit Hemd und Krawatte kommen.',
  'Alle mit „Sir“ ansprechen, auch den Trainer.',
  'Wer zu spät kommt, macht Liegestütze.',
];
const box = (t) => `<span><i></i> ${t}</span>`;
const kreuz = (frageText, optionen, kl = '') => `<div class="ankreuzen umbruch ${kl}"><b>${frageText}</b>${optionen.map(box).join('')}</div>`;

const CSS = `
.film-kopf { display: grid; grid-template-columns: 1fr 34mm; gap: 4mm; align-items: center; background: var(--kz); border-radius: 4mm; padding: 4mm 5mm; }
.film-kopf h1 { font-size: 23pt; color: var(--k); }
.film-kopf .unter { font-size: 10.5pt; color: var(--leise); margin-top: 1mm; }
.film-kopf p { margin-top: 2mm; }
table.vertrag { width: 100%; border-collapse: collapse; font-size: 11pt; }
.vertrag th { font: 700 10pt 'Bricolage', sans-serif; color: var(--k); text-align: center; padding: 0 0 1.4mm; width: 17mm; }
.vertrag th:first-child { text-align: left; width: auto; }
.vertrag td { border-top: 0.3mm solid var(--km); padding: 1.9mm 0; }
.vertrag td.k { text-align: center; }
.vertrag td.k i { display: inline-block; width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; vertical-align: middle; }
.vertrag td.n { width: 7mm; font-weight: 700; color: var(--k); }
.stopp { border: 0.5mm solid var(--k); border-radius: 4mm; padding: 3mm 4mm; display: grid; gap: 2.2mm; }
.stopp-kopf { display: flex; align-items: center; gap: 2.4mm; }
.stopp-kopf .schild { background: #c0392b; color: #fff; font: 700 9.5pt 'Bricolage', sans-serif; border-radius: 1.6mm; padding: 0.8mm 2.2mm; letter-spacing: .04em; }
.stopp-kopf b { font: 700 12.5pt 'Bricolage', sans-serif; color: var(--k); }
.stopp-kopf span.wann { color: var(--leise); font-size: 10pt; margin-left: auto; }
.stopp .ankreuzen { gap: 2mm 5mm; }
.stopp .ankreuzen b { flex-basis: 100%; }
.regler { display: grid; grid-template-columns: 22mm 1fr 22mm; align-items: center; gap: 3mm; font-weight: 700; font-size: 10.5pt; }
.regler span:last-child { text-align: right; }
.regler .bahn { height: 7mm; border-radius: 3.5mm; background: linear-gradient(90deg, var(--kz), var(--km)); position: relative; }
.regler .bahn i { position: absolute; top: 50%; width: 0.4mm; height: 4mm; background: var(--k); transform: translateY(-50%); opacity: .45; }
.zeile2 { display: flex; align-items: flex-end; gap: 2mm; font-weight: 700; }
.zeile2 .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 8mm; }
.zitat { font-style: italic; border-left: 1.2mm solid var(--k); padding: 1mm 0 1mm 3.4mm; }
.mein { border-radius: 4mm; background: var(--kz); padding: 3.4mm 4.4mm; display: grid; gap: 1.6mm; }
.mein h3 { color: var(--k); font-size: 13.5pt; }
.mein .unterschrift { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; margin-top: 2mm; font-size: 9.5pt; color: var(--leise); }
.mein .unterschrift span { border-top: 0.3mm solid var(--tinte); padding-top: 0.8mm; }
`;

function blatt() {
  const s = [];
  s.push(seite(3, `
    <div class="film-kopf"><div><h1>Coach Carter</h1><div class="unter">Film, 2005 · ab 12 · nach einer wahren Geschichte</div>
      <p>Ken Carter wird Basketball-Trainer an seiner alten Schule in Richmond, USA. Das Team hat <b>Talent</b>, aber keine <b>Disziplin</b>, und viele haben schlechte Noten. Carter hat einen Plan: Wer bei ihm spielen will, unterschreibt einen Vertrag.</p></div>
      ${peep('k3-team', 38)}</div>
    ${ueb('F.1', 'Vor dem Film: Würdest du unterschreiben?', meta(['uhr', '5 Min'], ['allein', 'allein']))}
    ${teil(1, 'Das steht in Carters Vertrag. Kreuz in jeder Zeile an.')}
    <table class="vertrag"><thead><tr><th colspan="2">Regel</th><th>klar, ja</th><th>schwer</th><th>niemals</th></tr></thead><tbody>
      ${VERTRAG.map((r, i) => `<tr><td class="n">${i + 1}</td><td>${esc(r)}</td><td class="k"><i></i></td><td class="k"><i></i></td><td class="k"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="zeile2">Am schwersten wäre für mich Regel Nr.<span class="l" style="flex:0 0 14mm"></span>, weil<span class="l"></span></div>
    <div class="stopp"><div class="stopp-kopf"><span class="schild">STOPP 1</span><b>Die Liegestütze</b><span class="wann">nach Etappe 1</span></div>
      <p>Cruz hat das Team verlassen und will zurück. Carter sagt: Erst 2500 Liegestütze und 1000 Sprints bis Freitag. Cruz schafft es nicht allein. Da machen die anderen für ihn weiter.</p>
      ${kreuz('Warum helfen ihm die anderen?', ['Ein Team hält zusammen.', 'Sie brauchen ihn als Spieler.', 'Sie wollen Carter zeigen, dass sie es können.', 'eigene Idee: ______________'])}
      <div><b>Was fehlt dem Team am Anfang mehr?</b></div>
      <div class="regler"><span>Talent</span><div class="bahn">${[25, 50, 75].map((x) => `<i style="left:${x}%"></i>`).join('')}</div><span>Disziplin</span></div>
    </div>
  `));
  s.push(seite(4, `
    <div class="stopp"><div class="stopp-kopf"><span class="schild">STOPP 2</span><b>Die Halle ist zu</b><span class="wann">nach Etappe 2</span></div>
      <p>Das Team hat noch kein Spiel verloren. Aber viele haben schlechte Noten. Carter schließt die Halle ab: kein Training, kein Spiel, bis die Noten stimmen. Eltern und Schule sind wütend.</p>
      ${kreuz('Ich finde Carters Entscheidung:', ['richtig', 'falsch', 'weiß nicht'])}
      <div class="zeile2">Weil<span class="l"></span></div>
    </div>
    <div class="stopp"><div class="stopp-kopf"><span class="schild">STOPP 3</span><b>Die tiefste Angst</b><span class="wann">nach dem Film</span></div>
      <p class="zitat">Cruz sagt: „Unsere tiefste Angst ist nicht, dass wir nicht genügen. Unsere tiefste Angst ist, dass wir unglaublich stark sind.“</p>
      <div class="zeile2">In meinen Worten heißt das:<span class="l"></span></div>
      ${zeilen(1)}
      ${kreuz('Das Team verliert das letzte Spiel. Carter ist trotzdem stolz. Warum?', ['Sie haben alles gegeben.', 'Sie haben jetzt gute Noten.', 'Mehrere gehen aufs College.', 'Sie sind ein echtes Team.'])}
    </div>
    ${wissen('Talent bringt dich ins Spiel. Disziplin hält dich drin: üben, auch wenn du keine Lust hast, und dranbleiben, auch wenn es nicht sofort klappt.')}
    ${ueb('F.2', 'Mein Vertrag mit mir', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <div class="mein"><h3>${ic('stern')} Vertrag</h3>
      <div class="zeile2">Darin will ich besser werden:<span class="l"></span></div>
      <div class="zeile2">Regel 1 für mich:<span class="l"></span></div>
      <div class="zeile2">Regel 2 für mich:<span class="l"></span></div>
      <div class="zeile2">Mein „Coach“, wer mir dabei hilft:<span class="l"></span></div>
      ${kreuz('Mein Vertrag gilt für:', ['1 Woche', '2 Wochen', 'bis zu den Ferien'])}
      <div class="unterschrift"><span>Datum</span><span>Unterschrift</span></div>
    </div>
  `));
  return s.join('\n');
}

function lehrer() {
  return lseite(3, `
    <div class="l-deckel"><span class="kicker">Kompass · Extra zu Heft #01 „Ich“ · Film</span><h1>Coach Carter (2005) · Arbeitsblatt</h1>
      <p>Spielfilm nach einer wahren Geschichte, FSK 12, ca. 136 Minuten. Passt zu Kapitel 3 „Was kann ich?“ (Talent und Disziplin) und Kapitel 4 „Was ist mir wichtig?“ (Sieg oder Zukunft). Für Gruppen mit Aufmerksamkeitsproblemen: drei Etappen à 40–45 Minuten mit kurzen Stopps. Das Blatt hat zwei Seiten, fast nur Ankreuzen und kurze Sätze.</p></div>
    ${lbox('Ablauf (zwei Doppelstunden oder drei Einzelstunden)', lablauf([
      ['5 Min', `F.1 „Würdest du unterschreiben?“ ${lsag('Würdet ihr bei so einem Trainer spielen?')} Kurz Hände heben lassen, nicht diskutieren.`, 'S. 1'],
      ['Etappe 1', 'Vom Anfang bis nach der Liegestütz-Szene, in der das Team für Cruz weitermacht (etwa 40 Min).', ''],
      ['5 Min', 'Stopp 1 ankreuzen. Dann Bewegungspause: Jede Person macht 5 Liegestütze oder Kniebeugen „für das Team“.', 'S. 1'],
      ['Etappe 2', 'Bis Carter die Halle abschließt und die Eltern sich beschweren (etwa 45 Min).', ''],
      ['5 Min', 'Stopp 2: Daumen hoch, runter oder seitlich, dann ankreuzen. Ein Satz zu „weil“ reicht.', 'S. 2'],
      ['Etappe 3', 'Bis zum Ende (etwa 50 Min).', ''],
      ['15 Min', 'Stopp 3, dann F.2 „Mein Vertrag mit mir“. Wer will, liest eine Regel vor. Verträge einsammeln oder ins Heft kleben; nach einer Woche nachfragen.', 'S. 2'],
    ]))}
    ${lbox('Tipps für unruhige Gruppen', [
      'Vor jeder Etappe sagen, worauf alle achten sollen (Stopp-Kasten vorlesen). Das Blatt liegt umgedreht, bis der Stopp kommt.',
      'Licht nicht ganz aus. Wer aufstehen muss, darf hinten stehen.',
      'Bonus zum Einstieg in F.2: die Spiegel-Szene aus „Creed“ (2015, etwa 2 Min): Rocky zeigt auf das Spiegelbild, das sei der härteste Gegner.',
    ])}
    ${lbox('Achtung', [
      'Derbe Sprache; unter den Spielern fällt oft das N-Wort. Vorher einordnen: Im Film reden die Jugendlichen so untereinander, in der Klasse ist es tabu.',
      'Eine Party mit Alkohol, Cruz verkauft Drogen, sein Cousin wird erschossen.',
      'Nebenhandlung: Ein Spieler wird Vater, seine Freundin entscheidet sich für einen Schwangerschaftsabbruch. Diese Szenen bei Bedarf überspringen.',
      'Alles auf dem Blatt ist freiwillig; niemand muss eigene Noten oder Regeln vorlesen.',
    ])}
    ${lbox('Brücken ins Heft', [
      '#01 Kapitel 3 (Lernkurve und Trainingsplan): „Mein Vertrag mit mir“ ist eine Kurzform davon.',
      '#01 Kapitel 4 (Werte): Was ist Carter wichtiger, Sieg oder Zukunft? Was ist dir wichtig?',
      '#12 Fokus („Dranbleiben“) und #15 Zukunft („Ziele erreichen“).',
    ])}
    <div style="flex:1"></div>
    <p style="font-size:8.5pt;color:var(--leise)">Film: „Coach Carter“, Regie Thomas Carter, 2005. Das Zitat von Cruz stammt von Marianne Williamson und ist hier frei übersetzt. Zeiten der Etappen ungefähr; bitte in Ihrer Fassung prüfen.</p>
  `);
}

await ausgeben(ZIEL, [
  ['Kompass-Extra-Film-Coach-Carter', 'Kompass Extra · Film: Coach Carter', HEFT_CSS + LEHRERHEFT_CSS + CSS, lehrer() + blatt()],
]);
