// KOMPASS EXTRA „Film: Hustle“ (15.12.2026, zweite Fassung: ohne Lehrerseite, tiefer): Arbeitsblatt zum Film „Hustle“ (2022, Netflix, ab 12)
// zu Heft #01 „Ich“, Kapitel 3 „Was kann ich?“ (Talent und Disziplin), mit Brücken zu #06 Ärger (Wut-Eisberg, Stopp-Plan) und #04 Gedanken.
// Drei Seiten: S. 1 vor dem Film (Knopf-Moment, Knopf-Kette, was unter dem Knopf liegt), S. 2 vier Szenen mit Blick auf mich,
// S. 3 nach dem Film (Talent oder Disziplin, mein Plan für den Knopf, mehr als ein Fehler, mein Training). Nur Deutsch.
//   node tools/kompass/film-hustle.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, peepsLaden, ic, meta, zeilen, wissen, ueb, teil, rahmen, HEFT_CSS, ausgeben } from './basis.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-ich.json');
const KAP = kapitel({
  1: ['Wer bin ich?', 'Identität und Persönlichkeit'],
  2: ['Was brauche ich?', 'Bedürfnisse und Energie'],
  3: ['Was kann ich?', 'Talent und Disziplin'],
  4: ['Was ist mir wichtig?', 'Werte und Ziele'],
});
const { seite } = rahmen({ nr: '01', thema: 'Ich · Film: Hustle', KAP, peep, fussText: 'Du entscheidest, was du aufschreibst.' });

const KOERPER = ['heiß im Gesicht', 'Herz rast', 'Fäuste ballen sich', 'Tunnelblick', 'laute Stimme', 'zittern'];
const DANACH = ['erleichtert', 'stolz', 'egal', 'peinlich', 'Ärger bekommen', 'Reue'];
const UNTER = ['Respekt', 'meine Familie', 'nicht schwach wirken', 'Gerechtigkeit', 'nicht ausgelacht werden', 'dazugehören'];
const SZENEN = [
  ['Der Fund', 'Bo spielt in Arbeitsschuhen Streetball und ist besser als alle. Stanley sieht in ihm mehr, als Bo selbst glaubt. Was sieht Stanley?', 'Hat schon mal jemand mehr in dir gesehen als du selbst? Wer, und wobei?'],
  ['Der Hügel', 'Jeden Morgen rennt Bo einen steilen Hügel hoch. Beim Training provoziert Stanley ihn absichtlich mit gemeinen Sprüchen. Warum macht er das?', 'Wobei brauchst du Training, das wehtut, damit du später stark bist?'],
  ['Der Ausraster', 'Beim wichtigen Probe-Spiel macht ein Gegner Sprüche über Bos Familie. Bo verliert die Nerven. Was liegt unter seinem Knopf?', 'Was hast du schon mal verloren, weil du ausgerastet bist? Zum Beispiel Vertrauen, eine Chance, eine Freundschaft.'],
  ['Die zweite Chance', 'Bo spielt noch einmal gegen denselben Gegner. Der provoziert wieder. Was macht Bo diesmal anders?', 'Bei wem oder wobei hättest du gern eine zweite Chance? Was würdest du diesmal anders machen?'],
];
const STOPP = ['tief ausatmen', 'bis 5 zählen', 'weggehen', 'denken: „Der will, dass ich ausraste.“', 'Fäuste lockern', 'mit jemandem reden'];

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
.regler { display: grid; grid-template-columns: 32mm 1fr 32mm; align-items: center; gap: 3mm; margin: 1mm 0 1mm; font-weight: 700; }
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
.k-kette { flex: none; display: grid; grid-template-columns: 1fr 5mm 1fr 5mm 1fr 5mm 1fr; align-items: stretch; }
.k-kette .pfeil { display: grid; place-items: center; color: var(--k); font: 700 14pt 'Bricolage', sans-serif; }
.k-glied { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2.2mm 2.6mm; display: grid; grid-template-rows: auto auto 1fr; gap: 1mm; background: #fff; }
.k-glied .t { font: 700 10.5pt 'Bricolage', sans-serif; color: var(--k); }
.k-glied .f { font-size: 9pt; color: var(--leise); line-height: 1.25; }
.k-glied .zeilen { align-self: end; }
.chips { display: flex; flex-wrap: wrap; gap: 1.6mm; }
.chips span { display: inline-flex; align-items: center; gap: 1.4mm; border: 0.35mm solid var(--km); border-radius: 99px; padding: 0.9mm 2.6mm; font-size: 10pt; background: #fff; }
.chips i { width: 3.4mm; height: 3.4mm; border: 0.35mm solid var(--k); border-radius: 0.8mm; flex: none; }
.eis { flex: none; border-radius: 4mm; overflow: hidden; border: 0.4mm solid var(--km); }
.eis .oben { background: var(--kz); padding: 3mm 4mm; display: grid; grid-template-columns: 26mm 1fr; gap: 3mm; align-items: center; }
.eis .spitze { width: 26mm; height: 15mm; clip-path: polygon(50% 0, 100% 100%, 0 100%); background: #fff; border-bottom: 0.4mm solid var(--k); }
.eis .unten { background: #1f3b5c; color: #fff; padding: 3mm 4mm 3.6mm; display: grid; gap: 2mm; }
.eis .unten b { color: #fff; }
.eis .unten .chips span { background: rgba(255,255,255,.95); color: var(--tinte); border-color: transparent; }
.eis .unten .zeile2 .l { border-color: rgba(255,255,255,.6); }
.szene .ich { margin-top: 1.6mm; padding-top: 1.4mm; border-top: 0.3mm dashed var(--km); font-size: 10.3pt; }
.szene .ich b { color: var(--tinte); }
.mehr { background: #1f2b4d; color: #fff; border-radius: 4mm; padding: 3.6mm 4.6mm; display: grid; gap: 1.6mm; }
.mehr h3 { font-size: 13pt; }
.mehr .zeile2 .l { border-color: rgba(255,255,255,.7); }
.mehr .klein { font-size: 10pt; color: #dfe4ee; }
`;

const kette = (t, f, n = 2) => `<div class="k-glied"><span class="t">${t}</span><span class="f">${f}</span>${zeilen(n, 6.4)}</div>`;
const chips = (l) => `<div class="chips">${l.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}</div>`;

function blatt() {
  const s = [];
  // Seite 1: vor dem Film
  s.push(seite(3, `
    <div class="film-kopf"><div><h1>Hustle</h1><div class="unter">Film, 2022 · Netflix</div>
      <p>Bo Cruz arbeitet in Spanien auf dem Bau und spielt nebenbei Streetball. Der Talentscout Stanley entdeckt ihn und will ihn in die NBA bringen. Bo hat riesiges Talent. Aber er hat auch einen Gegner, den man nicht sieht: seinen Knopf.</p></div>
      ${peep('k3-geschafft', 38)}</div>
    ${ueb('F.1', 'Vor dem Film: mein Knopf', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p>Fast jeder hat einen „Knopf“: einen Spruch oder eine Situation, bei der er sofort hochgeht. Wer deinen Knopf kennt, kann dich steuern. Wer ihn selbst kennt, kann ihn schützen.</p>
    ${teil(1, 'Denk an einen Moment, in dem jemand deinen Knopf gedrückt hat. Du musst nicht aufschreiben, wer es war.')}
    <div class="k-kette">
      ${kette('Auslöser', 'Was ist passiert? Was wurde gesagt?')}<span class="pfeil">→</span>
      ${kette('Im Körper', 'Was hast du gespürt?', 1).replace('<div class="zeilen">', chips(KOERPER.slice(0, 4)) + '<div class="zeilen">')}<span class="pfeil">→</span>
      ${kette('Im Kopf', 'Welcher Gedanke kam?')}<span class="pfeil">→</span>
      ${kette('Was ich tat', 'Was hast du gemacht oder gesagt?')}
    </div>
    <div class="zwei2" style="display:grid;grid-template-columns:auto 1fr;gap:3mm;align-items:center"><b>Danach habe ich mich gefühlt:</b>${chips(DANACH)}</div>
    ${teil(2, 'Unter jedem Knopf liegt etwas, das dir wichtig ist. Wie bei einem Eisberg: Die Wut sieht man, den Grund darunter nicht.')}
    <div class="eis">
      <div class="oben"><div class="spitze"></div><div><b>Über Wasser, das sehen die anderen:</b> Ich gehe hoch, werde laut oder schlage zurück.</div></div>
      <div class="unten"><b>Unter Wasser, das ist mir eigentlich wichtig (achte im Film darauf, was bei Bo darunter liegt):</b>${chips(UNTER)}
        <div class="zeile2" style="color:#fff">Bei mir ist es vor allem:<span class="l"></span></div></div>
    </div>
  `));
  // Seite 2: während des Films
  s.push(seite(3, `
    ${ueb('F.2', 'Während des Films: vier Szenen', meta(['uhr', 'im Film'], ['stift', 'Stichworte']))}
    ${teil(1, 'Oben geht es um Bo, unten um dich. Stichworte reichen. Du kannst nach dem Film weiterschreiben.')}
    <div class="szenen">${SZENEN.map(([t, f, ich], i) => `<div class="szene"><span class="n">${i + 1}</span><div><b>${esc(t)}.</b> ${esc(f)}${zeilen(2, 6.4)}<div class="ich"><b>Und du?</b> ${esc(ich)}${zeilen(2, 6.4)}</div></div></div>`).join('')}</div>
  `));
  // Seite 3: nach dem Film
  s.push(seite(3, `
    ${ueb('F.3', 'Talent oder Disziplin?', meta(['uhr', '5 Min'], ['paar', 'zu zweit']))}
    <p>Was hat Bo am Ende so weit gebracht? Mach ein Kreuz auf dem Balken. Dann erklärt euch gegenseitig, warum.</p>
    <div class="regler"><span>nur Talent</span><div class="bahn">${[25, 50, 75].map((x) => `<i style="left:${x}%"></i>`).join('')}</div><span>nur Disziplin</span></div>
    <div class="zeile2">Das Wichtigste, was Stanley Bo beigebracht hat:<span class="l"></span></div>
    ${wissen('Wer dich provoziert, will, dass du die Kontrolle verlierst. Ruhig bleiben ist keine Schwäche, sondern ein Können. Man trainiert es wie einen Wurf: oft, in kleinen Schritten, auch wenn es nervt.')}
    ${ueb('F.4', 'Mein Plan für den Knopf', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <div class="spiegel">
      <div class="gegner"><b>1 · Mein Frühwarnsignal</b><span style="font-size:10pt;color:var(--leise)">Woran merke ich, dass es gleich losgeht?</span>${zeilen(2, 7)}</div>
      <div class="ich"><b>2 · Mein Stopp</b><span style="font-size:10pt;color:var(--leise)">Was mache ich in den ersten 5 Sekunden?</span>${chips(STOPP)}</div>
    </div>
    <div class="zeile2">3 · Statt auszurasten, mache ich:<span class="l"></span></div>
    <div class="zeile2">4 · Mein Satz im Kopf (wie Stanley ihn sagen würde):<span class="l"></span></div>
    <div class="mehr"><h3>Mehr als ein Ausraster</h3>
      <span class="klein">Bo hat Fehler gemacht, und trotzdem hat Stanley an ihn geglaubt. Ein Fehler ist nicht der ganze Mensch.</span>
      <div class="zeile2">Ich bin mehr als:<span class="l"></span></div>
      <div class="zeile2">Ich bin auch:<span class="l"></span></div></div>
    <div class="plan"><h3>${ic('stern')} Mein Training für diese Woche</h3>
      <div class="zeile2">Das übe ich, klein und genau:<span class="l"></span></div>
      <div class="zeile2">Mein „Stanley“, wer mir dabei hilft:<span class="l"></span></div></div>
  `));
  return s.join('\n');
}

await ausgeben(ZIEL, [
  ['Kompass-Extra-Film-Hustle', 'Kompass Extra · Film: Hustle', HEFT_CSS + CSS, blatt()],
], { heft: 'extra-film-hustle' });
