// KOMPASS EXTRA „Film: Coach Carter“ (15.12.2026, zweite Fassung nach Feedback „nicht ansprechend genug“): Arbeitsblatt zum Film
// „Coach Carter“ (2005, FSK 12) zu Heft #01 „Ich“, Kapitel 3 „Was kann ich?“ (Talent und Disziplin) und 4 „Was ist mir wichtig?“.
// Für Gruppen mit Aufmerksamkeitsproblemen: Film-Bingo während des Films, drei „Timeout“-Karten (anhalten, selbst Coach sein, dann weiterschauen),
// Coach-o-Meter und „Mein Spielzug“ auf einem halben Basketballfeld statt Regeln und Vertrag.
// Drei Seiten in einer PDF: S. 1 Hinweise für die Lehrperson, S. 2–3 Arbeitsblatt. Nur Deutsch.
//   node tools/kompass/film-coach-carter.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, peepsLaden, rahmen, HEFT_CSS, ausgeben, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox } from './basis.mjs';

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

// Film-Bingo: Momente, die sicher im Film vorkommen
const BINGO = [
  ['✍️', 'Jemand unterschreibt einen Vertrag'], ['🫡', 'Ein Spieler sagt „Sir“'], ['💪', 'Liegestütze'], ['🏃', 'Sprints bis zum Umfallen'],
  ['👔', 'Das Team trägt Krawatte'], ['🏀', 'Ein Dunk'], ['🎉', 'Eine Party'], ['🔒', 'Die Halle wird abgeschlossen'],
  ['😡', 'Eltern sind wütend auf Carter'], ['📚', 'Das Team lernt in der Halle'], ['😢', 'Jemand weint'], ['⏱️', 'Entscheidung in letzter Sekunde'],
];
const opt = (l) => `<div class="wahl">${l.map((t) => `<span><i></i>${t}</span>`).join('')}</div>`;

// Kleines Basketball-Symbol (SVG)
const BALL = (g = 30) => `<svg viewBox="0 0 100 100" width="${g}mm" height="${g}mm"><circle cx="50" cy="50" r="46" fill="#e8762b" stroke="#1b2233" stroke-width="3"/><path d="M50 4v92M4 50h92M18 18c18 16 18 48 0 64M82 18c-18 16-18 48 0 64" fill="none" stroke="#1b2233" stroke-width="3"/><ellipse cx="36" cy="30" rx="12" ry="7" fill="#fff" opacity=".25" transform="rotate(-30 36 30)"/></svg>`;

// Halbes Basketballfeld mit drei Stationen für „Mein Spielzug“
function feld() {
  return `<div class="feld"><svg viewBox="0 0 180 96" preserveAspectRatio="none" class="feld-bg">
      <rect x="1" y="1" width="178" height="94" rx="3" fill="#f6dcc0" stroke="#c98a4b" stroke-width="1"/>
      <path d="M150 20 H178 M150 76 H178 M150 20 V76" fill="none" stroke="#fff" stroke-width="1.4"/>
      <path d="M178 6 A 56 56 0 0 0 178 90" fill="none" stroke="#fff" stroke-width="1.4"/>
      <circle cx="150" cy="48" r="11" fill="none" stroke="#fff" stroke-width="1.4"/>
      <path d="M1 30 A 18 18 0 0 1 1 66" fill="none" stroke="#fff" stroke-width="1.4"/>
      <path d="M38 70 C 70 88, 100 86, 120 62" fill="none" stroke="#1b2233" stroke-width="1.1" stroke-dasharray="3 2.4"/>
      <path d="M120 62 l-1.2 -4.6 l 4.4 1.8 z" fill="#1b2233"/>
      <path d="M126 50 C 136 30, 152 26, 166 44" fill="none" stroke="#e8762b" stroke-width="1.6" stroke-dasharray="3 2.4"/>
      <path d="M166 44 l-4.8 -0.4 l 2.8 -3.8 z" fill="#e8762b"/>
      <rect x="171" y="40" width="2" height="16" fill="#1b2233"/><circle cx="168" cy="48" r="4.2" fill="none" stroke="#e8762b" stroke-width="1.4"/>
    </svg>
    <div class="st st1"><b><span>1</span> Hier stehe ich jetzt</b><span class="l"></span><span class="l"></span></div>
    <div class="st st2"><b><span>2</span> Mein Training: Das übe ich</b><span class="l"></span><span class="l"></span></div>
    <div class="st st3"><b><span>3</span> Mein Korb: mein Ziel</b><span class="l"></span><span class="l"></span></div>
    <div class="st st4"><b>🤝 Wer mir den Ball zuspielt (hilft):</b><span class="l"></span></div>
  </div>`;
}

const CSS = `
:root { --ball: #e8762b; --ball-z: #fdeadb; --nacht: #1b2233; }
.poster { background: var(--nacht); color: #fff; border-radius: 4mm; padding: 5mm 6mm; display: grid; grid-template-columns: 1fr 30mm; gap: 4mm; align-items: center; position: relative; overflow: hidden; }
.poster::after { content: ""; position: absolute; right: -18mm; bottom: -30mm; width: 70mm; height: 70mm; border: 0.8mm solid rgba(255,255,255,.12); border-radius: 50%; }
.poster .k { font: 700 9pt 'Bricolage', sans-serif; letter-spacing: .14em; color: var(--ball); }
.poster h1 { font-size: 34pt; line-height: 1; margin-top: 1mm; letter-spacing: .01em; }
.poster p { margin-top: 2.4mm; font-size: 11pt; color: #dfe4ee; }
.poster .spruch { margin-top: 3mm; font: 700 12pt 'Bricolage', sans-serif; color: #fff; }
.poster .spruch span { color: var(--ball); }
.blockkopf { display: flex; align-items: baseline; gap: 3mm; }
.blockkopf h2 { font-size: 17pt; color: var(--nacht); }
.blockkopf .tag { font: 700 9pt 'Bricolage', sans-serif; color: #fff; background: var(--ball); border-radius: 1.6mm; padding: 0.7mm 2.2mm; letter-spacing: .06em; }
.blockkopf .info { margin-left: auto; color: var(--leise); font-size: 10pt; }
.fbingo { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 31mm; align-content: start; gap: 2mm; flex: none; }
.fbingo div { border: 0.45mm solid var(--nacht); border-radius: 2.6mm; padding: 2.4mm 2mm; display: grid; grid-template-rows: auto 1fr; justify-items: center; text-align: center; font-size: 9.8pt; line-height: 1.2; position: relative; }
.fbingo .e { font-size: 21pt; line-height: 1.1; }
.fbingo div:nth-child(odd) { background: var(--ball-z); }
.fbingo small { position: absolute; top: 1mm; left: 1.6mm; font-size: 7.5pt; color: var(--leise); }
.timeout { border-radius: 4mm; border: 0.6mm solid var(--nacht); overflow: hidden; }
.timeout .band { background: var(--nacht); color: #fff; display: flex; align-items: center; gap: 3mm; padding: 2mm 4mm; }
.timeout .uhr { font: 700 11pt 'Bricolage', sans-serif; background: var(--ball); color: var(--nacht); border-radius: 1.4mm; padding: 0.4mm 2.4mm; letter-spacing: .08em; }
.timeout .band b { font: 700 12.5pt 'Bricolage', sans-serif; }
.timeout .band .wann { margin-left: auto; font-size: 9.5pt; color: #c5cce0; }
.timeout .innen { padding: 3mm 4mm; display: grid; gap: 2mm; }
.timeout .du { font: 700 11.5pt 'Bricolage', sans-serif; color: var(--ball); }
.wahl { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 4mm; font-size: 10.8pt; }
.wahl span { display: flex; align-items: center; gap: 2mm; }
.wahl i { width: 5mm; height: 5mm; border: 0.45mm solid var(--nacht); border-radius: 1.2mm; flex: none; }
.danach { display: flex; align-items: flex-end; gap: 2mm; font-size: 10.5pt; color: var(--leise); }
.danach .l, .zeile2 .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 7.5mm; }
.zeile2 { display: flex; align-items: flex-end; gap: 2mm; font-weight: 700; }
.zwei2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.zitat { background: var(--nacht); color: #fff; border-radius: 4mm; padding: 4mm 5mm; display: grid; gap: 1.6mm; }
.zitat q { font: 700 13pt/1.25 'Bricolage', sans-serif; quotes: "„" "“"; }
.zitat .wer { color: var(--ball); font-size: 9.5pt; font-weight: 700; }
.meter { display: grid; grid-template-columns: repeat(10, 1fr); gap: 1mm; margin-top: 1mm; }
.meter span { height: 8mm; border-radius: 1.4mm; border: 0.35mm solid var(--nacht); display: grid; place-items: center; font: 700 9.5pt 'Bricolage', sans-serif; }
.meter span:nth-child(-n+3) { background: #fff; } .meter span:nth-child(n+4):nth-child(-n+7) { background: var(--ball-z); } .meter span:nth-child(n+8) { background: #f6b98a; }
.meter-leg { display: flex; justify-content: space-between; font-size: 9pt; color: var(--leise); }
.feld { position: relative; height: 84mm; }
.feld-bg { position: absolute; inset: 0; width: 100%; height: 100%; }
.feld .st { position: absolute; background: rgba(255,255,255,.92); border-radius: 2.6mm; padding: 1.6mm 2.4mm; display: grid; gap: 0.6mm; font-size: 10pt; }
.feld .st b { font-family: 'Bricolage', sans-serif; display: flex; align-items: center; gap: 1.6mm; }
.feld .st b span { width: 5.4mm; height: 5.4mm; border-radius: 50%; background: var(--nacht); color: #fff; display: grid; place-items: center; font-size: 9pt; }
.feld .st .l { border-bottom: 0.3mm solid var(--linie); height: 6.4mm; }
.feld .st1 { left: 4mm; top: 6mm; width: 58mm; }
.feld .st2 { left: 62mm; top: 52mm; width: 60mm; }
.feld .st3 { right: 22mm; top: 6mm; width: 56mm; }
.feld .st3 b span { background: var(--ball); }
.feld .st4 { left: 4mm; bottom: 4mm; width: 54mm; }
`;

function blatt() {
  const s = [];
  s.push(seite(3, `
    <div class="poster"><div><div class="k">KOMPASS-FILM · NACH EINER WAHREN GESCHICHTE · AB 12</div><h1>COACH CARTER</h1>
      <p>Richmond, USA. Ein Basketball-Team mit viel Talent und schlechten Noten. Dann kommt ein neuer Coach, und der will mehr als nur Siege.</p>
      <div class="spruch">Talent bringt dich ins Spiel. <span>Disziplin hält dich drin.</span></div></div>${BALL(28)}</div>
    <div class="blockkopf"><span class="tag">WÄHREND DES FILMS</span><h2>Film-Bingo</h2><span class="info">Kreuz ab, was du siehst. Wer hat am Ende die meisten?</span></div>
    <div class="fbingo">${BINGO.map(([e, t], i) => `<div><small>${i + 1}</small><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="zeile2">Meine Kreuze:<span class="l" style="flex:0 0 14mm"></span>von 12 <span style="width:6mm"></span> Mein Lieblingsspieler:<span class="l"></span></div>
    <div class="timeout"><div class="band"><span class="uhr">TIMEOUT 1</span><b>Cruz will zurück</b><span class="wann">Film hält an</span></div>
      <div class="innen"><p>Cruz hat Carter vor allen beleidigt und ist abgehauen. Jetzt steht er wieder in der Halle und will ins Team.</p>
        <div class="du">Du bist Coach. Was machst du?</div>
        ${opt(['Er darf sofort zurück.', 'Er muss sich hart beweisen.', 'Nein. Wer geht, ist raus.', 'Eigene Idee: ____________'])}
        <div class="danach">Und Carter? Er sagt:<span class="l"></span></div></div></div>
  `));
  s.push(seite(4, `
    <div class="timeout"><div class="band"><span class="uhr">TIMEOUT 2</span><b>Ungeschlagen, aber …</b><span class="wann">Film hält an</span></div>
      <div class="innen"><p>Dein Team hat noch kein Spiel verloren. Die ganze Stadt feiert euch. Aber du erfährst: Viele Spieler haben schlechte Noten oder schwänzen.</p>
        <div class="du">Du bist Coach. Was machst du?</div>
        ${opt(['Weiterspielen. Siege zählen.', 'Nur die Schlechten sperren.', 'Alle sperren, bis die Noten stimmen.', 'Eigene Idee: ____________'])}
        <div class="danach">Und Carter? Er macht:<span class="l"></span></div></div></div>
    <div class="timeout"><div class="band"><span class="uhr">TIMEOUT 3</span><b>Das letzte Spiel</b><span class="wann">vor dem Finale</span></div>
      <div class="innen"><div class="du">Dein Tipp: Wie geht es aus?</div>
        ${opt(['Klarer Sieg', 'Knapper Sieg', 'Knapp verloren', 'Klar verloren'])}
        <div class="danach">Nach dem Spiel: Was hat das Team trotzdem gewonnen?<span class="l"></span></div></div></div>
    <div class="zwei2">
      <div class="zitat"><q>Unsere tiefste Angst ist nicht, dass wir nicht genügen. Unsere tiefste Angst ist, dass wir unglaublich stark sind.</q><span class="wer">CRUZ, IN DER HALLE</span></div>
      <div><b>Coach-o-Meter: Wie hart ist Carter?</b><div class="meter">${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div><div class="meter-leg"><span>ganz entspannt</span><span>gnadenlos</span></div>
        <div class="zeile2" style="margin-top:2.4mm">In seinem Team wäre ich:</div>${opt(['sofort dabei', 'nie im Leben'])}</div>
    </div>
    <div class="blockkopf"><span class="tag">NACH DEM FILM</span><h2>Mein Spielzug</h2><span class="info">Was ist dein Korb? Wie kommst du hin?</span></div>
    ${feld()}
  `));
  return s.join('\n');
}

function lehrer() {
  return lseite(3, `
    <div class="l-deckel"><span class="kicker">Kompass · Extra zu Heft #01 „Ich“ · Film</span><h1>Coach Carter (2005) · Arbeitsblatt</h1>
      <p>Spielfilm nach einer wahren Geschichte, FSK 12, ca. 136 Minuten. Passt zu Kapitel 3 „Was kann ich?“ (Talent und Disziplin) und Kapitel 4 „Was ist mir wichtig?“ (Sieg oder Zukunft). Gebaut für Gruppen mit Aufmerksamkeitsproblemen: Bingo hält die Augen am Film, drei Timeouts teilen ihn in Etappen, und bei jedem Timeout entscheiden die Jugendlichen zuerst selbst, bevor sie sehen, was Carter tut.</p></div>
    ${lbox('Ablauf (zwei Doppelstunden oder drei Einzelstunden)', lablauf([
      ['3 Min', `Poster vorlesen, Bingo erklären. ${lsag('Ihr kreuzt ab, was ihr seht. Wer am Ende die meisten Kreuze hat, gewinnt.')} Nicht reinrufen, nur kreuzen.`, 'S. 1'],
      ['Etappe 1', 'Film starten. <b>Anhalten, sobald Cruz in die Halle kommt und zurück ins Team will</b> (etwa nach 35–40 Min).', ''],
      ['5 Min', 'Timeout 1: allein ankreuzen, dann kurz Hände heben pro Antwort. Weiterschauen; die Zeile „Und Carter?“ füllen sie danach. Bewegungspause: Alle machen 5 Liegestütze oder Kniebeugen „für Cruz“.', 'S. 1'],
      ['Etappe 2', '<b>Anhalten, wenn Carter die Notenberichte der Lehrer liest</b>, bevor er die Halle abschließt (etwa nach 75–80 Min).', ''],
      ['5 Min', 'Timeout 2: ankreuzen, Hände heben, weiterschauen.', 'S. 2'],
      ['Etappe 3', '<b>Anhalten vor dem letzten Spiel</b> (Turnier), Timeout 3 tippen, dann bis zum Ende.', 'S. 2'],
      ['15 Min', 'Bingo auszählen (Sieger nennen). Zitat laut vorlesen: Was meint Cruz? Coach-o-Meter. Dann „Mein Spielzug“ allein; wer will, stellt seinen Korb vor.', 'S. 2'],
    ]))}
    ${lbox('Tipps für unruhige Gruppen', [
      'Blatt und Stift liegen bereit, Bingo ist die einzige Aufgabe während des Films.',
      'Bei jedem Timeout erst ankreuzen lassen, dann abstimmen: Das Raten macht neugierig auf die nächste Etappe.',
      'Licht nicht ganz aus. Wer aufstehen muss, darf hinten stehen.',
      'Bonus zum Einstieg in „Mein Spielzug“: die Spiegel-Szene aus „Creed“ (2015, etwa 2 Min).',
    ])}
    ${lbox('Achtung', [
      'Derbe Sprache; unter den Spielern fällt oft das N-Wort. Vorher einordnen: Im Film reden die Jugendlichen so untereinander, in der Klasse ist es tabu.',
      'Eine Party mit Alkohol, Cruz verkauft Drogen, sein Cousin wird erschossen.',
      'Nebenhandlung: Ein Spieler wird Vater, seine Freundin entscheidet sich für einen Schwangerschaftsabbruch. Diese Szenen bei Bedarf überspringen.',
    ])}
    ${lbox('Brücken ins Heft', [
      '#01 Kapitel 3 (Lernkurve und Trainingsplan): „Mein Spielzug“ ist eine Kurzform davon.',
      '#01 Kapitel 4 (Werte): Was ist Carter wichtiger, Sieg oder Zukunft? Und dir?',
      '#12 Fokus („Dranbleiben“) und #15 Zukunft („Ziele erreichen“).',
    ])}
    <div style="flex:1"></div>
    <p style="font-size:8.5pt;color:var(--leise)">Film: „Coach Carter“, Regie Thomas Carter, 2005. Das Zitat von Cruz stammt von Marianne Williamson und ist frei übersetzt. Zeiten ungefähr; bitte in Ihrer Fassung prüfen.</p>
  `);
}

await ausgeben(ZIEL, [
  ['Kompass-Extra-Film-Coach-Carter', 'Kompass Extra · Film: Coach Carter', HEFT_CSS + LEHRERHEFT_CSS + CSS, lehrer() + blatt()],
]);
