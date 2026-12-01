// KOMPASS #06 „Ärger“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md).
//   1 Wut verstehen · 2 Stopp, bevor es knallt · 3 Streit lösen · 4 Wieder gut machen
//   node tools/kompass/aerger.mjs [<zielordner>]        (Standard: offline/kompass)
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-aerger.json');
const KAP = kapitel({
  1: ['Wut verstehen', 'Was mich auf die Palme bringt'],
  2: ['Stopp, bevor es knallt', 'Wut bremsen'],
  3: ['Streit lösen', 'Lösungen für beide'],
  4: ['Wieder gut machen', 'Entschuldigen und vertragen'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '06', thema: 'Ärger', KAP, peep });

// ---------------------------------------------------------------- Inhalte
const KNOEPFE = [['⚖️', 'ungerecht behandelt'], ['😂', 'ausgelacht'], ['👪', 'Familie beleidigt'], ['🗣️', 'unterbrochen'], ['🏆', 'verloren'], ['🎒', 'Sachen genommen'], ['📢', 'angeschrien'], ['🤥', 'angelogen'], ['🙈', 'ignoriert'], ['✋', 'ohne Fragen angefasst'], ['📱', 'Handyverbot'], ['⏰', 'gehetzt']];
const UNTER = [['🩹', 'verletzt'], ['😨', 'Angst'], ['😳', 'Scham'], ['😞', 'enttäuscht'], ['💚', 'eifersüchtig'], ['😵', 'gestresst'], ['😴', 'müde'], ['🍽️', 'hungrig'], ['🙇', 'hilflos']];
const EISBERG_FAELLE = ['Nach einem Test knallt jemand die Tür.', 'Jemand schreit seinen kleinen Bruder an, weil der sein Handy genommen hat.', 'Beim Fußball tritt jemand nach einem Foul gegen den Ball, weit weg.', 'Jemand beleidigt im Chat seine beste Freundin, weil sie mit anderen ins Kino geht.', 'Jemand wirft sein Heft auf den Boden, als die Lehrerin ihn vor allen kritisiert.', 'Jemand ist den ganzen Tag gereizt und weiß nicht warum. Er hat kaum geschlafen.'];
const OKAY = [['wütend sein', 'G'], ['jemanden schlagen', 'V'], ['laut sagen: „Das ärgert mich!“', 'G'], ['Sachen kaputt machen', 'V'], ['eine Pause machen und rausgehen', 'G'], ['jemanden beleidigen', 'V'], ['auf den Boden stampfen und gehen', 'G'], ['jemandem drohen', 'V']];
const SIGNALE = [['🔴', 'rotes Gesicht'], ['✊', 'Fäuste'], ['😬', 'Zähne zusammenbeißen'], ['📢', 'laute Stimme'], ['👀', 'starrer Blick'], ['🫁', 'schnelles Atmen'], ['🦶', 'stampfen'], ['🙆', 'Schultern hoch']];
const FERNBEDIENUNG = [['⏸️', 'Pause', 'Stopp! Erst mal nichts sagen, nichts tun.'], ['🔉', 'Leiser', 'Drei lange Atemzüge, langsam ausatmen.'], ['🔄', 'Umschalten', 'Anders denken: „Was ist wirklich passiert?“'], ['🚪', 'Raus', 'Kurz weggehen: „Ich brauche eine Minute.“']];
const AUSLOESER = ['Jemand rempelt dich an und lacht.', 'Deine Schwester hat dein Ladekabel genommen.', 'Im Spiel wirst du unfair gefoult.', 'Jemand macht einen Witz über deine Mutter.', 'Die Lehrerin schimpft dich, obwohl der andere angefangen hat.', 'Du verlierst online zum fünften Mal hintereinander.'];
const MYTHEN = [['Wer seine Wut an einem Kissen auslässt, wird ruhiger.', 'M'], ['Laufen oder Sport baut Wut-Energie ab.', 'F'], ['Hunger macht schneller gereizt.', 'F'], ['Wer seine Wut zeigt, ist stark.', 'M'], ['Wenig Schlaf macht reizbar.', 'F'], ['Wut geht von selbst runter, wenn man ihr keine neue Nahrung gibt.', 'F'], ['Wütend sein ist schlecht.', 'M'], ['Wer seine Wut immer runterschluckt, wird ruhiger.', 'M']];

const ORANGE_ROLLEN = [['🧃', 'Rolle A', 'Du brauchst die Orange unbedingt. Du willst frischen Orangensaft machen, für deine kranke Oma. Dafür brauchst du das Fruchtfleisch. Verrate deinen Grund nur, wenn du direkt gefragt wirst.'], ['🎂', 'Rolle B', 'Du brauchst die Orange unbedingt. Du backst einen Orangenkuchen für ein Fest. Dafür brauchst du die Schale. Verrate deinen Grund nur, wenn du direkt gefragt wirst.']];
const ORANGE_ERGEBNIS = ['halb und halb geteilt', 'einer hat alles bekommen', 'beide haben bekommen, was sie brauchen', 'keine Einigung'];
const WOFUER = [
  ['🪟', '„Fenster auf!“ – „Nein, zu!“', ['Grund: Dem einen ist heiß. Dem anderen zieht es in den Nacken.', 'Fenster auf und Platz tauschen', 'Losen, wer gewinnt', 'Das Fenster bleibt zu']],
  ['📺', '„Ich will an den Fernseher!“ – „Nein, ich!“', ['Grund: Der eine will Fußball schauen, der andere will zocken. Das Spiel beginnt erst in einer Stunde.', 'Erst zocken, dann Fußball', 'Keiner darf', 'Wer älter ist, bestimmt']],
  ['📚', '„Ich will den Laptop!“ – „Ich brauche ihn!“', ['Grund: Die eine muss etwas drucken, der andere will Musik hören.', 'Erst drucken, dann Musik', 'Wer zuerst da war', 'Streiten, bis einer aufgibt']],
];
const SCHLICHT = [['📏', 'Regeln klären', 'Ausreden lassen, nicht beleidigen, ehrlich sein.'], ['🗣️', 'Jeder erzählt', 'Erst A, dann B. Der Schlichter wiederholt kurz.'], ['💬', 'Gefühle und Wünsche', '„Ich war … , weil … . Ich wünsche mir …“'], ['💡', 'Lösungen sammeln', 'Alle Ideen zählen, auch verrückte.'], ['🤝', 'Abmachung', 'Eine Lösung, mit der beide leben können. Handschlag.']];
const STREIT_FAELLE = ['Zwei wollen in der Pause denselben Tischtennisschläger.', 'Einer hat ein Foto vom anderen ohne Fragen in die Gruppe geschickt.', 'Bei der Gruppenarbeit macht einer nichts, die anderen alles.', 'Zwei Freundinnen streiten, weil die eine ein Geheimnis weitererzählt hat.', 'Im Bus sitzt jemand jeden Tag auf dem Platz, den der andere „seinen“ nennt.', 'Einer hat den Ball des anderen auf das Dach geschossen.'];
const SCHLICHT_SAETZE = ['„Seid ihr einverstanden: ausreden lassen, nicht beleidigen, ehrlich sein?“', '„Erzähl, was passiert ist.“ – „Habe ich richtig verstanden, dass …?“', '„Wie hast du dich gefühlt? Was wünschst du dir?“', '„Was könntet ihr tun, damit es für beide passt?“', '„Mit welcher Lösung seid ihr beide einverstanden?“'];
const TIERE = [['🦈', 'Hai', 'Ich will gewinnen.'], ['🐢', 'Schildkröte', 'Ich ziehe mich zurück.'], ['🧸', 'Teddybär', 'Ich gebe nach, Hauptsache Frieden.'], ['🦊', 'Fuchs', 'Jeder gibt ein bisschen nach.'], ['🦉', 'Eule', 'Wir suchen eine Lösung für beide.']];
const TIER_SIT = ['Dein Bruder will eine andere Serie schauen als du.', 'In der Gruppenarbeit will einer alles bestimmen.', 'Dein Freund hat schon wieder dein Ladekabel nicht zurückgegeben.', 'Beim Fußball streitet ihr, ob der Ball im Aus war.'];

const TREPPE = [['1', 'Wir sind nicht einer Meinung'], ['2', 'Wir werden laut und hören nicht mehr zu'], ['3', 'Wir beleidigen uns'], ['4', 'Wir drohen und ziehen andere hinein'], ['5', 'Es wird gewalttätig']];
const TREPPE_KARTEN = ['Ihr seid euch nicht einig, welches Spiel ihr spielt.', 'Ihr werdet laut und unterbrecht euch ständig.', 'Einer sagt: „Du bist so dumm.“', 'Einer schreibt in den Klassenchat, dass keiner mehr mit dem anderen reden soll.', 'Einer schubst den anderen.', 'Einer droht: „Nach der Schule bist du dran.“'];
const ENTSCHULDIGUNGEN = [['„Sorry, aber du hast angefangen.“', 'F'], ['„Es tut mir leid, dass ich dich vor allen ausgelacht habe. Das war gemein.“', 'E'], ['„Ja ja, sorry.“', 'F'], ['„Ich habe dein Handy runtergeworfen. Es tut mir leid. Ich helfe dir, es reparieren zu lassen.“', 'E'], ['„Tut mir leid, wenn du dich angegriffen fühlst.“', 'F'], ['„Es tut mir leid. Nächstes Mal frage ich, bevor ich deine Sachen nehme.“', 'E'], ['„Ich entschuldige mich, aber das war doch nur Spaß.“', 'F'], ['„Okay, ich sag ja schon sorry. Zufrieden?“', 'F']];
const ENT_TEILE = [['👆', 'Sagen, was ich getan habe', '„Ich habe dich vor allen ausgelacht.“'], ['💛', 'Es tut mir leid, weil …', '„… das gemein war und dich verletzt hat.“'], ['🔧', 'So mache ich es wieder gut', '„Ich sage den anderen, dass es nicht stimmte.“'], ['🔁', 'Nächstes Mal …', '„… lache ich nicht mehr über dich.“']];
const BUFFET = [['🔧', 'etwas reparieren oder ersetzen'], ['🤝', 'bei etwas helfen'], ['🗣️', 'vor anderen richtigstellen'], ['🎁', 'eine kleine Geste, z. B. ein Snack'], ['⏳', 'Zeit lassen, wenn der andere noch sauer ist'], ['🔁', 'es beim nächsten Mal anders machen']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const AERGER_CSS = `
.pult { background: #2b3550; border-radius: 6mm; padding: 4mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm 2mm; flex: none; }
.pult > div { display: grid; justify-items: center; gap: 1mm; text-align: center; }
.pult .knopf { width: 17mm; height: 17mm; border-radius: 50%; background: #fff; border: 1.2mm solid #9aa2b1; box-shadow: 0 1mm 0 #11182b; display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 15pt; }
.pult span:last-child { color: #fff; font-size: 9pt; font-weight: 700; }
.legende3 { display: flex; gap: 5mm; flex: none; font-size: 10.5pt; font-weight: 700; }
.legende3 span { display: inline-flex; gap: 1.5mm; align-items: center; } .legende3 i { width: 5mm; height: 5mm; border-radius: 50%; display: inline-block; }
.eisberg { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.eisberg svg { height: 100%; width: auto; max-width: 100%; }
.glas { display: grid; grid-template-columns: 34mm 1fr; gap: 4mm; align-items: center; background: #eef4fb; border-radius: 4mm; padding: 3mm 4mm; flex: none; }
.glas svg { width: 100%; height: auto; }
table.zwei-sp { width: 100%; border-collapse: collapse; flex: none; }
table.zwei-sp th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.zwei-sp td { border-top: 0.3mm solid var(--linie); padding: 1.7mm 1.5mm; font-size: 10.5pt; }
table.zwei-sp td.c { width: 26mm; text-align: center; } table.zwei-sp td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.zehn { display: flex; gap: 1.5mm; flex: none; align-items: center; }
.zehn span { width: 9mm; height: 9mm; border-radius: 50%; display: grid; place-items: center; font: 700 10pt 'Bricolage'; color: #fff; }
.fern { display: grid; grid-template-columns: 58mm 1fr; gap: 5mm; align-items: center; flex: none; }
.fernbedienung { background: #1f2b4d; border-radius: 14mm 14mm 8mm 8mm; padding: 6mm 5mm; display: grid; gap: 3mm; }
.fernbedienung .tk { background: #fff; border-radius: 4mm; padding: 2mm 3mm; display: flex; gap: 2mm; align-items: center; font: 700 11pt 'Bricolage'; }
.fernbedienung .tk .e { font-size: 15pt; }
.fernbedienung .tk.leer { background: transparent; border: 0.5mm dashed #9aa2b1; color: #c9d0da; font-weight: 500; }
.fern-text { display: grid; gap: 2mm; }
.fern-text > div { display: grid; grid-template-columns: 9mm 1fr; gap: 2mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding-bottom: 1.5mm; }
.fern-text .e { font-size: 15pt; } .fern-text b { color: var(--k); font-family: 'Bricolage'; display: block; } .fern-text span.t { font-size: 10pt; }
.wahl { display: inline-block; border: 0.4mm solid var(--km); border-radius: 5mm; padding: 1mm 2.5mm; margin: 0.6mm 0.5mm; font-size: 9.5pt; }
.rollen2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.rollen2 > div { border-radius: 4mm; padding: 3mm; display: grid; grid-template-columns: 36mm 1fr; gap: 3mm; align-items: center; }
.schlicht { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.schlicht > div { border-radius: 3.5mm; padding: 3.5mm 2.5mm; min-height: 52mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.schlicht .n { font: 700 22pt/1 'Bricolage'; color: var(--k); } .schlicht .e { font-size: 20pt; } .schlicht b { font: 700 11pt 'Bricolage'; color: var(--k); } .schlicht span:last-child { font-size: 9.8pt; }
.tiere { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.tiere > div { border-radius: 3.5mm; padding: 2.5mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; background: var(--kz); }
.tiere .e { font-size: 24pt; } .tiere b { font: 700 11pt 'Bricolage'; color: var(--k); } .tiere span:last-child { font-size: 8.8pt; }
table.tiertab { width: 100%; border-collapse: collapse; flex: none; }
table.tiertab th { font-size: 14pt; font-family: 'Noto Color Emoji'; padding: 0 1mm 1mm; text-align: center; font-weight: 400; }
table.tiertab td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; font-size: 10.3pt; }
table.tiertab td.c { width: 14mm; text-align: center; } table.tiertab td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 50%; }
.treppe5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; align-items: end; flex: none; }
.treppe5 > div { border-radius: 3mm 3mm 0 0; padding: 2.5mm 2mm; color: #fff; display: grid; gap: 1mm; align-content: start; }
.treppe5 .n { font: 700 18pt/1 'Bricolage'; } .treppe5 span:last-child { font-size: 9.5pt; font-weight: 700; }
table.stufen { width: 100%; border-collapse: collapse; flex: none; }
table.stufen td { border-top: 0.3mm solid var(--linie); padding: 1.7mm 1.5mm; font-size: 10.3pt; }
table.stufen td.z { width: 48mm; text-align: right; white-space: nowrap; }
table.stufen td.z span { display: inline-grid; place-items: center; width: 6.5mm; height: 6.5mm; border-radius: 50%; border: 0.45mm solid var(--km); font: 700 9pt 'Bricolage'; margin-left: 1.2mm; }
.ent4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.ent4 > div { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1mm; align-content: start; border: 0.5mm solid var(--km); }
.ent4 .e { font-size: 16pt; } .ent4 b { font: 700 10.5pt 'Bricolage'; color: var(--k); } .ent4 span:last-child { font-size: 9.3pt; font-style: italic; }
`;

// ---------------------------------------------------------------- Grafiken
function eisbergSvg() {
  let s = `<svg viewBox="0 0 200 150"><rect x="0" y="34" width="200" height="116" fill="#dbeafb"/><path d="M0 34 Q25 30 50 34 T100 34 T150 34 T200 34" fill="none" stroke="#2f7fbf" stroke-width="0.8"/>`;
  s += `<path d="M80 34 L100 6 L118 34 Z" fill="#fff" stroke="#2f7fbf" stroke-width="1"/><text x="100" y="28" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="#d4446c">WUT</text>`;
  s += `<path d="M80 34 L30 120 Q100 150 170 118 L118 34 Z" fill="#f4f9ff" fill-opacity=".85" stroke="#2f7fbf" stroke-width="1"/>`;
  const pos = [[72, 50], [100, 50], [128, 50], [62, 72], [100, 72], [138, 72], [54, 96], [100, 96], [146, 96]];
  UNTER.forEach(([e, t], i) => { const [x, y] = pos[i]; s += `<rect x="${x - 16}" y="${y - 8}" width="32" height="15" rx="4" fill="#fff" stroke="#9aa2b1" stroke-width="0.6"/><text x="${x}" y="${y - 0.5}" text-anchor="middle" font-family="Noto Color Emoji" font-size="5.5">${e}</text><text x="${x}" y="${y + 5.2}" text-anchor="middle" font-family="Atkinson" font-weight="700" font-size="4.2" fill="#1b2233">${t}</text>`; });
  s += `<text x="8" y="46" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#2f7fbf">Was man nicht sieht:</text>`;
  return s + '</svg>';
}
function glasSvg() {
  let s = `<svg viewBox="0 0 60 80"><rect x="12" y="8" width="36" height="66" rx="6" fill="#eef4fb" stroke="#5b6474" stroke-width="1.2"/><rect x="10" y="4" width="40" height="7" rx="2" fill="#9aa2b1"/>`;
  const farben = ['#d4446c', '#e08a0b', '#5a4fcf', '#0e8a73', '#f2b300'];
  for (let i = 0; i < 46; i++) { const x = 16 + ((i * 37) % 28), y = 16 + ((i * 53) % 52); s += `<circle cx="${x}" cy="${y}" r="${0.8 + (i % 3) * 0.4}" fill="${farben[i % 5]}"/>`; }
  return s + '</svg>';
}

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Wut verstehen, bremsen, Streit lösen und sich wieder vertragen', [['u-sami', 80], ['u-lina', 80], ['u-nele', 60], ['u-ben', 82], ['u-chloe', 80], ['u-finn', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Wut ist ein starkes Gefühl, und ein wichtiges: Sie zeigt, dass etwas nicht in Ordnung ist. Problematisch wird es erst, wenn die Wut bestimmt, was du tust. In diesem Kapitel findest du deine roten Knöpfe, schaust unter die Oberfläche der Wut und testest mit einem Glitzerglas, wie Wut sich wieder legt.', [
    ['1.1', 'Mein Schaltpult', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Der Wut-Eisberg', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['1.3', 'Das Wut-Glas', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['1.4', 'Gefühl okay, Tat zählt', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
  ], 'Was steckt hinter meiner Wut?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Mein Schaltpult', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <p class="lead">Jeder Mensch hat Knöpfe, auf die man nur drücken muss, und schon geht die Wut los. Mal deine Knöpfe in drei Farben aus.</p>
    <div class="legende3"><span><i style="background:#d4446c"></i> macht mich sehr wütend</span><span><i style="background:#f2b300"></i> ein bisschen</span><span><i style="background:#0e8a73"></i> ist mir egal</span></div>
    <div class="pult">${KNOEPFE.map(([e, t]) => `<div><span class="knopf">${e}</span><span>${t}</span></div>`).join('')}</div>
    ${aktion('paar', 'Vergleicht zu zweit', 'Zeigt euch eure Schaltpulte, wenn ihr wollt. Wo habt ihr beide Rot? Wo ist einer rot und der andere grün?')}
    ${wissen('Wer seine roten Knöpfe kennt, ist nicht mehr so leicht zu steuern. Manche drücken absichtlich auf deine Knöpfe, um dich zum Ausrasten zu bringen. Wenn du das merkst, kannst du entscheiden: Ich lasse mich nicht steuern.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k1-wut', 48), 'Wenn jemand meine Familie beleidigt, explodiere ich sofort.', 24)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der Wut-Eisberg', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wut ist wie ein Eisberg: Man sieht nur die Spitze. Darunter verstecken sich oft andere Gefühle, die man nicht so gern zeigt.</p>
    ${aktion('karten', 'In der Gruppe', ['Zieht eine Fall-Karte und lest sie vor.', 'Was könnte unter der Wut stecken? Legt die passenden Gefühls-Karten unter den Eisberg auf eurer Matte.', 'Erklärt einer anderen Gruppe euren Eisberg.'])}
    <div class="eisberg">${eisbergSvg()}</div>
    ${teil('!', 'Und bei dir? Denk an das letzte Mal, als du wütend warst. Mal unter dem Wasser aus, was darunter war.')}
    ${wissen('Wer weiß, was unter seiner Wut steckt, kann besser sagen, was er wirklich braucht. „Ich bin wütend“ wird dann zu „Ich bin enttäuscht“ oder „Ich habe Angst“. Und manchmal steckt einfach Hunger oder Müdigkeit dahinter.')}
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Das Wut-Glas', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <div class="glas">${glasSvg()}<div style="display:grid;gap:1.5mm"><p class="lead">In einem Glas mit Wasser schwimmt Glitzer. Wenn man es schüttelt, wirbelt alles durcheinander, wie im Kopf bei Wut. Wie lange dauert es, bis das Wasser wieder klar ist?</p></div></div>
    ${vorhersage('Wie lange dauert es, bis das Glas wieder klar ist?', ['10 Sekunden', 'eine Minute', 'fünf Minuten'])}
    ${aktion('auge', 'So geht das Experiment', ['Eure Lehrerin oder euer Lehrer schüttelt das Glas kräftig und stellt es hin.', 'Alle schauen still zu und atmen ruhig. Niemand redet.', 'Wer meint, das Wasser ist klar, hebt die Hand. Die Lehrperson stoppt die Zeit.', 'Zweite Runde: Das Glas wird alle paar Sekunden wieder angestoßen. Was passiert?'])}
    <div class="ankreuzen">${feld('Runde 1: klar nach', 'Sekunden', 16)}${feld('Runde 2:', '', 0)}<span><i></i> wird nie klar</span><span><i></i> dauert länger</span></div>
    ${wissen('Wut legt sich von selbst, wenn man ihr Zeit lässt und sie nicht immer neu anstößt. Neu angestoßen wird sie durch Gedanken wie „Der hat das extra gemacht!“, durch Weitererzählen oder Zurückschreiben im Chat. Wer wartet und atmet, sieht danach wieder klar.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k1-ruhig', 46)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Gefühl okay, Tat zählt', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wütend sein ist erlaubt. Aber nicht alles, was man aus Wut tut, ist okay. Kreuzt zu zweit an.</p>
    <table class="zwei-sp"><thead><tr><th></th><th style="color:#0e8a73">✅ okay</th><th style="color:#d4446c">🛑 nicht okay</th></tr></thead><tbody>
      ${OKAY.map(([t]) => `<tr><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Für deine Gefühle kannst du nichts. Für das, was du tust, bist du verantwortlich, auch wenn du wütend bist. „Ich war halt sauer“ entschuldigt keinen Schlag. Die gute Nachricht: Was man tut, kann man üben. Damit geht es im nächsten Kapitel weiter.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k1-kopf', 56)}</div>
    ${check(['Ich kenne meine roten Knöpfe.', 'Ich weiß, dass unter Wut oft andere Gefühle stecken.', 'Ich weiß, dass Wut sich legt, wenn ich ihr Zeit lasse.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Wut steigt wie ein Thermometer: erst langsam, dann schnell. Wer früh merkt, dass es hochgeht, kann noch bremsen. In diesem Kapitel spielst du Wut in Zeitlupe, baust dir eine Fernbedienung gegen Wut, prüfst, welche Tipps gegen Wut wirklich helfen, und lernst einen kühlenden Atem.', [
    ['2.1', 'Wut in Zeitlupe', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['raum', 'Theater'])],
    ['2.2', 'Meine Fernbedienung', meta(['uhr', '35 Min'], ['paar', 'zu zweit'])],
    ['2.3', 'Mythos oder Fakt?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['klasse', 'Klasse'])],
    ['2.4', 'Der kühle Atem', meta(['uhr', '10 Min'], ['allein', 'allein'])],
  ], 'Wie bremse ich, bevor die Wut mich steuert?', 'k2-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Wut in Zeitlupe', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['raum', 'Theater']))}
    <p class="lead">Eine Person wird in Zeitlupe immer wütender: von 1 (ganz ruhig) bis 10 (explodiert), in 30 Sekunden, nur mit Gesicht und Körper. Die andere Person ruft laut, welche Signale sie sieht.</p>
    <div class="zwei" style="align-items:end">${sprecher(peep('k2-cool', 40), 'Stufe 1: alles ruhig.', 20)}${sprecher(peep('k2-zeitlupe', 44), 'Stufe 8: Fäuste, rotes Gesicht …', 22)}</div>
    ${teil('!', 'Welche Signale hast du bei deinem Partner gesehen? Kreuz an.')}
    ${tickliste(SIGNALE, 4)}
    ${teil('!', 'Bei welcher Zahl würdest du bei dir auf Stopp drücken? Kreis ein.')}
    <div class="zehn">${Array.from({ length: 10 }, (_, i) => `<span style="background:${['#0e8a73', '#0e8a73', '#3fa35e', '#8cb93d', '#e0b62c', '#e0a400', '#e07b0b', '#e05a2b', '#d4446c', '#b2203f'][i]}">${i + 1}</span>`).join('')}</div>
    ${wissen('Je früher du bremst, desto leichter geht es. Bei 3 oder 4 ist das noch einfach. Bei 9 ist der Kopf schon fast ausgeschaltet, dann hilft nur noch: raus aus der Situation.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Meine Fernbedienung', meta(['uhr', '35 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Stell dir vor, du hast eine Fernbedienung für deine Wut. Vier Tasten helfen dir, bevor es knallt.</p>
    <div class="fern">
      <div class="fernbedienung">${FERNBEDIENUNG.map(([e, t]) => `<span class="tk"><span class="e">${e}</span>${t}</span>`).join('')}<span class="tk leer">+ meine Taste</span></div>
      <div class="fern-text">${FERNBEDIENUNG.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}</span></span></div>`).join('')}<div><span class="e">✏️</span><span><b>Meine eigene Taste</b><span class="t">Erfinde eine fünfte Taste und schreib sie auf die Fernbedienung.</span></span></div></div>
    </div>
    ${aktion('karten', 'Zu zweit üben', ['Eine Person liest eine Auslöser-Karte vor und spielt kurz, wie die Wut hochkommt.', 'Die andere hält eine Tasten-Karte hoch: Pause, Leiser, Umschalten oder Raus.', 'Die erste Person führt die Taste aus: Stopp sagen, atmen, anders denken oder kurz rausgehen.', 'Nach drei Karten tauscht ihr.'])}
    ${ankreuzen('Meine Lieblingstaste:', ['Pause', 'Leiser', 'Umschalten', 'Raus'])}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Mythos oder Fakt?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['klasse', 'Klasse']))}
    <p class="lead">Über Wut erzählt man sich vieles. Was stimmt? Eure Lehrerin oder euer Lehrer liest einen Satz vor. Lauft auf die Seite <b>Mythos</b> (stimmt nicht) oder <b>Fakt</b> (stimmt). Kreuzt danach an.</p>
    <table class="zwei-sp"><thead><tr><th></th><th style="color:#5a4fcf">🧚 Mythos</th><th style="color:#0e8a73">📏 Fakt</th></tr></thead><tbody>
      ${MYTHEN.map(([t]) => `<tr><td>${esc(t)}</td><td class="c" style="color:#5a4fcf"><i></i></td><td class="c" style="color:#0e8a73"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('Ich stand', 'von 8 Malen richtig.', 12)}</div>
    ${wissen('Viele glauben, man müsse Wut „rauslassen“, zum Beispiel an einem Kissen. Forscher haben aber gezeigt: Wer auf etwas einschlägt, bleibt eher wütend. Besser hilft Bewegung ohne Schlagen, wie Laufen, und alles, was den Körper beruhigt.')}
    ${ueb('2.4', 'Der kühle Atem', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    ${aktion('herz', 'So geht es', 'Forme die Lippen zu einem kleinen O, als würdest du durch einen Strohhalm trinken. Atme langsam durch den Mund ein und spür, wie die Luft kühl hereinströmt. Atme langsam durch die Nase aus. Sechsmal. Wut fühlt sich heiß an, dieser Atem kühlt.')}
    ${check(['Ich erkenne die Signale, wenn Wut hochkommt.', 'Ich kenne meine Fernbedienung gegen Wut.', 'Ich weiß, was gegen Wut wirklich hilft.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Streit gehört zum Leben. Entscheidend ist, wie er endet: mit einem Gewinner und einem Verlierer, oder mit einer Lösung für beide. In diesem Kapitel streitet ihr um eine Orange, lernt die Streitschlichtung in fünf Schritten und findet heraus, welches Konflikt-Tier ihr seid.', [
    ['3.1', 'Das Orangen-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.2', 'Streitschlichtung in fünf Schritten', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'])],
    ['3.3', 'Welches Konflikt-Tier bin ich?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Wie finden wir eine Lösung, mit der beide leben können?', 'k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Orangen-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Es gibt nur noch <b>eine</b> Orange, und ihr beide braucht sie unbedingt. Jeder bekommt eine geheime Rollenkarte. Ihr habt drei Minuten, um euch zu einigen.</p>
    ${vorhersage('Wie geht es bei den meisten Paaren aus?', ['halb und halb', 'einer bekommt alles', 'beide bekommen, was sie brauchen'])}
    <div class="rollen2">
      <div style="background:#fdf0d8">${peep('k3-a', 38)}<div><b style="color:#a35f00;font:700 14pt Bricolage">Person A</b><p class="klein">liest heimlich Rollenkarte A</p></div></div>
      <div style="background:#eceafc">${peep('k3-b', 38)}<div><b style="color:#3d33a8;font:700 14pt Bricolage">Person B</b><p class="klein">liest heimlich Rollenkarte B</p></div></div>
    </div>
    ${teil('!', 'Wie habt ihr euch geeinigt? Kreuz an.')}
    ${tickliste(ORANGE_ERGEBNIS.map((t, i) => [['🔪', '🏆', '🤝', '❌'][i], t]), 2)}
    ${ankreuzen('Habt ihr gefragt, wofür der andere die Orange braucht?', ['ja', 'nein'])}
    ${teil('!', 'Die Zauberfrage: „Wofür brauchst du das?“ Lies den Grund. Kreis die Lösung ein, bei der beide bekommen, was sie brauchen.')}
    <table class="stufen">${WOFUER.map(([e, f, [g, ...l]]) => `<tr><td style="width:64mm"><b>${e} ${esc(f)}</b><br><span class="klein">${esc(g)}</span></td><td>${l.map((x) => `<span class="wahl">${esc(x)}</span>`).join(' ')}</td></tr>`).join('')}</table>
    ${wissen('A braucht das Fruchtfleisch für Saft, B nur die Schale für einen Kuchen. Wer fragt „Wofür brauchst du sie?“, findet eine Lösung, bei der <b>beide alles</b> bekommen. Die meisten teilen aber einfach halb und halb, ohne zu fragen. Bei Streit lohnt es sich, nach dem Grund hinter der Forderung zu fragen.')}
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Streitschlichtung in fünf Schritten', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Ihr seid zu dritt: zwei Streitende und ein Schlichter. Der Schlichter ist neutral: Er hilft beiden, er entscheidet nicht.</p>
    <div class="schlicht">${SCHLICHT.map(([e, t, b], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    <div class="zwei" style="align-items:end">
      ${sprecher(peep('k3-schlichter', 62), 'Okay, jetzt erzählst du. Danach bist du dran.', 22)}
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} So übt ihr</p><p>Zieht eine Fall-Karte. Die Streitenden spielen den Streit kurz an, dann führt der Schlichter durch die fünf Schritte. Danach wechseln die Rollen. Jeder ist einmal Schlichter.</p></div>
    </div>
    <div class="box" style="flex:none"><p style="font-weight:700;color:var(--k)">🗒️ Spickzettel für Schlichter</p>${SCHLICHT_SAETZE.map((t, i) => `<p style="font-size:10pt"><b style="color:var(--k)">${i + 1}</b> ${esc(t)}</p>`).join('')}</div>
    ${teil('!', 'Als Schlichter habe ich … Kreuz an, was geklappt hat.')}
    ${tickliste([['📏', 'die Regeln geklärt'], ['🔁', 'beide wiederholt'], ['💬', 'nach Gefühlen gefragt'], ['💡', 'Ideen sammeln lassen'], ['🤝', 'eine Abmachung gefunden'], ['⚖️', 'nicht Partei ergriffen']], 3)}
    ${wissen('Bei Schritt 3 hilft die Ich-Satz-Treppe aus Heft #01: „Ich war wütend, weil … Ich brauche …“ So hört der andere zu, statt sich zu verteidigen.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Welches Konflikt-Tier bin ich?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <p class="lead">Menschen streiten verschieden. In fünf Ecken hängt je ein Tier. Eure Lehrerin oder euer Lehrer liest eine Situation vor, und du gehst zu dem Tier, das du meistens bist.</p>
    <div class="tiere">${TIERE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    <table class="tiertab"><thead><tr><th></th>${TIERE.map(([e]) => `<th>${e}</th>`).join('')}</tr></thead><tbody>
      ${TIER_SIT.map((t) => `<tr><td>${esc(t)}</td>${TIERE.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Mein häufigstes Tier:', TIERE.map(([e, t]) => t))}
    ${wissen('Jedes Tier hat seinen Platz: Manchmal ist Nachgeben klug, manchmal ein Kompromiss. Bei wichtigen Streits bringt die <b>Eule</b> meistens das Beste: eine Lösung, mit der beide zufrieden sind, wie bei der Orange.')}
    ${check(['Ich frage nach dem Grund hinter einer Forderung.', 'Ich kenne die fünf Schritte der Streitschlichtung.', 'Ich weiß, welches Konflikt-Tier ich meistens bin.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Nach einem Streit ist nicht automatisch alles wieder gut. Ein echtes „Es tut mir leid“ und etwas wiedergutmachen helfen, dass man sich wieder vertraut. In diesem Kapitel steigst du die Konflikt-Treppe hinauf und hinunter, lernst den Unterschied zwischen einer echten und einer falschen Entschuldigung und legst einen alten Ärger ab.', [
    ['4.1', 'Die Konflikt-Treppe', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.2', 'Echt oder falsch entschuldigt?', meta(['uhr', '30 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Das Wiedergutmachungs-Buffet', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['4.4', 'Den Ärger-Stein ablegen', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
  ], 'Wie wird es nach einem Streit wieder gut?', 'k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Die Konflikt-Treppe', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Streit kann Stufe für Stufe schlimmer werden, wie auf einer Treppe. Legt die Fall-Karten auf die richtige Stufe der Boden-Treppe. Kreis dann im Heft die Stufe ein.</p>
    <div class="treppe5">${TREPPE.map(([n, t], i) => `<div style="background:${['#0e8a73', '#8cb93d', '#e0a400', '#e07b0b', '#d4446c'][i]};min-height:${18 + i * 9}mm"><span class="n">${n}</span><span>${t}</span></div>`).join('')}</div>
    <table class="stufen">${TREPPE_KARTEN.map((t) => `<tr><td>${esc(t)}</td><td class="z">Stufe${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</td></tr>`).join('')}</table>
    ${wissen('Je höher die Stufe, desto schwerer kommt man wieder herunter. Auf Stufe 1 und 2 könnt ihr es oft allein klären. Ab Stufe 3 hilft ein Schlichter. Ab Stufe 4 braucht ihr eine erwachsene Person.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('k3-kopf', 46)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Echt oder falsch entschuldigt?', meta(['uhr', '30 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Nicht jedes „Sorry“ ist eine Entschuldigung. Kreuzt zu zweit an.</p>
    <table class="zwei-sp"><thead><tr><th></th><th style="color:#0e8a73">💛 echt</th><th style="color:#d4446c">🙄 falsch</th></tr></thead><tbody>
      ${ENTSCHULDIGUNGEN.map(([t]) => `<tr><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Eine echte Entschuldigung hat vier Teile')}
    <div class="ent4">${ENT_TEILE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${esc(b)}</span></div>`).join('')}</div>
    ${aktion('paar', 'Zu zweit üben', 'Nehmt eine Situation von der Konflikt-Treppe. Einer entschuldigt sich mit allen vier Teilen, der andere sagt, ob es echt klang. Dann tauscht ihr.')}
    <div class="zwei" style="align-items:end">${sprecher(peep('k4-sorry', 40), 'Es tut mir leid, dass ich dich ausgelacht habe.', 20)}${sprecher(peep('k4-ok', 40), 'Danke. Das ist okay.', 20)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Das Wiedergutmachungs-Buffet', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Manchmal reicht ein Satz nicht. Dann kann man etwas tun. Such dir aus dem Buffet aus, was zu diesen beiden Situationen passt.</p>
    <div class="zwei">
      <div class="box"><b style="color:var(--k)">📱 Du hast aus Versehen das Handy deines Freundes fallen lassen. Das Glas hat einen Sprung.</b>${tickliste(BUFFET, 1)}</div>
      <div class="box"><b style="color:var(--k)">💬 Du hast im Chat über eine Mitschülerin gelästert, und sie hat es gelesen.</b>${tickliste(BUFFET, 1)}</div>
    </div>
    ${wissen('Wiedergutmachen heißt nicht, sich zu bestrafen. Es heißt, Verantwortung zu übernehmen. Und wer sich entschuldigt hat, darf auch hoffen, dass der andere irgendwann verzeiht. Erzwingen kann man es nicht.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${peep('u-chloe', 50)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Den Ärger-Stein ablegen', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Alter Ärger ist wie ein Stein, den man mit sich herumträgt. Er macht den Rucksack schwer. In dieser Übung legst du ihn ab.</p>
    ${aktion('herz', 'So geht es', ['Jeder bekommt einen kleinen Stein oder knüllt ein Stück Papier zu einer Kugel.', 'Halte ihn in der Hand und schließ die Augen. Denk an einen Ärger, den du schon lange mitträgst. Du musst ihn niemandem verraten.', 'Spür, wie schwer der Stein ist. Atme dreimal lang aus.', 'Steh auf und leg den Stein in die Schale in der Mitte. Sag in Gedanken: „Ich lege den Ärger ab.“'])}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k4-stein', 64)}</div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['leichter', 'gleich', 'weiß nicht'])}
    ${regel('Ablegen heißt nicht vergessen und nicht, dass alles okay war. Es heißt: Ich will mich davon nicht mehr steuern lassen. Wenn ein Ärger zu schwer ist, um ihn allein abzulegen, sprich mit jemandem darüber.')}
    ${check(['Ich erkenne, auf welcher Stufe ein Streit steht.', 'Ich kann mich echt entschuldigen.', 'Ich weiß, wie ich etwas wiedergutmachen kann.'])}
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  b.push(raster('Eisberg: Fälle und Gefühle', 'Übung 1.2 · 1 Satz pro Gruppe', [...EISBERG_FAELLE.slice(0, 3).map((w) => karte('Fall', vi[0], vi[1], 'Übung 1.2', { e: '😠', w }, 'text')), ...UNTER.map(([e, w]) => karte('unter der Wut', vi[0], vi[1], 'Gefühl', { e, w }))]));
  b.push(raster('Eisberg: weitere Fälle', 'Übung 1.2', [...EISBERG_FAELLE.slice(3).map((w) => karte('Fall', vi[0], vi[1], 'Übung 1.2', { e: '😠', w }, 'text')), ...Array(9).fill(leerkarte('unter der Wut', vi[0], vi[1], 'eigenes Gefühl'))]));
  b.push(raster('Fernbedienung: Tasten und Auslöser', 'Übung 2.2 · 1 Satz pro Paar', [...FERNBEDIENUNG.map(([e, w, s2]) => karte('Taste', gr[0], gr[1], 'Fernbedienung', { e, w, s: s2 })), ...AUSLOESER.map((w) => karte('Auslöser', ro[0], ro[1], 'Übung 2.2', { e: '🔥', w }, 'text')), leerkarte('Auslöser', ro[0], ro[1], 'eigener Auslöser'), leerkarte('Auslöser', ro[0], ro[1], 'eigener Auslöser')]));
  b.push(`<section class="pm"><h1 style="color:#a35f00">Das Orangen-Experiment: Rollenkarten</h1><p class="hinweis">Übung 3.1 · eine Hälfte pro Person · nicht dem Partner zeigen</p><div style="flex:1;display:grid;grid-template-rows:1fr 1fr;gap:6mm">${ORANGE_ROLLEN.map(([e, t, b2]) => `<div style="border:0.6mm dashed #f6d39a;border-radius:6mm;padding:10mm;display:grid;align-content:center;gap:4mm"><span style="font-family:'Noto Color Emoji';font-size:60pt">${e} 🍊</span><span style="font:700 34pt Bricolage;color:#a35f00">${t}</span><span style="font-size:19pt;line-height:1.4">${b2}</span></div>`).join('')}</div></section>`);
  b.push(raster('Fall-Karten: Streitschlichtung', 'Übung 3.2 · 1 Satz pro Dreiergruppe', [...STREIT_FAELLE.map((w) => karte('Streit', or[0], or[1], 'Übung 3.2', { e: '⚡', w }, 'text')), ...[['🙋', 'Streitende Person A'], ['🙋', 'Streitende Person B'], ['⚖️', 'Schlichter']].flatMap(([e, w]) => [karte('Rolle', or[0], or[1], 'Übung 3.2', { e, w }), karte('Rolle', or[0], or[1], 'Übung 3.2', { e, w })])]));
  TIERE.forEach(([e, t, b2]) => b.push(`<section class="ecke" style="background:#fdf0d8"><span class="e">${e}</span><h1 style="color:#a35f00">${t}</h1><p>${b2}</p><p style="font-size:9pt;color:#5b6474">Konflikt-Tiere · Übung 3.3</p></section>`));
  TREPPE.forEach(([n, t], i) => b.push(`<section class="boden"><span class="sn" style="background:${['#0e8a73', '#8cb93d', '#e0a400', '#e07b0b', '#d4446c'][i]}">${n}</span><h1>${t}</h1><p class="bsp" style="font-size:9pt">Konflikt-Treppe · Bodenblatt ${n} von 5 · Übung 4.1</p></section>`));
  b.push(raster('Fall-Karten: Konflikt-Treppe', 'Übung 4.1 · 1 Satz pro Gruppe', [...TREPPE_KARTEN.map((w) => karte('Treppe', ro[0], ro[1], 'Welche Stufe?', { w }, 'text')), ...Array(6).fill(leerkarte('Treppe', ro[0], ro[1], 'eigene Situation'))]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('wut', 'Einstieg oder Abschluss zu Kapitel 1: Woher kommt Wut?')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #06 · für Lehrpersonen</div><h1>Ärger · vier Doppelstunden</h1>
    <p>Die Schüler erkennen ihre Auslöser und was unter ihrer Wut steckt, üben, Wut früh zu bremsen, lösen Konflikte so, dass beide gewinnen, und lernen, sich echt zu entschuldigen. Die Übungen sind aktiv: Schaltpult malen, Glitzerglas beobachten, Wut in Zeitlupe spielen, um eine Orange verhandeln, schlichten, Ecken und Treppen.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Wut verstehen</b><br>Mein Schaltpult · Der Wut-Eisberg mit Fall-Karten · Experiment Wut-Glas · Gefühl okay, Tat zählt</div>
    <div ${kap(2)}><b>2 · Stopp, bevor es knallt</b><br>Wut in Zeitlupe · Meine Fernbedienung mit Auslöser-Karten · Mythos oder Fakt? · Der kühle Atem</div>
    <div ${kap(3)}><b>3 · Streit lösen</b><br>Orangen-Experiment · Streitschlichtung in fünf Schritten zu dritt · Konflikt-Tiere in fünf Ecken</div>
    <div ${kap(4)}><b>4 · Wieder gut machen</b><br>Konflikt-Treppe auf dem Boden · Echt oder falsch entschuldigt? · Wiedergutmachungs-Buffet · Den Ärger-Stein ablegen</div>
  </div>
  <div class="box warn"><b>Damit sich alle trauen:</b> Manche Schüler erleben Wut und Gewalt zu Hause. Niemand muss eigene Streits erzählen; gearbeitet wird mit Karten. Wenn ein Schüler von Gewalt berichtet oder sehr starke Wut zeigt: nach der Stunde allein ansprechen und den SePAS einbeziehen.</div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Wut verstehen <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler kennen ihre Auslöser, verstehen Wut als Deckgefühl für andere Gefühle, erleben, dass Wut ohne neue Nahrung abklingt, und trennen Gefühl und Verhalten.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6, rote, gelbe und grüne Stifte</li><li>Eisberg-Karten (Kartenbogen S. 1–2), 1 Satz pro Gruppe; ein A3-Blatt mit gezeichnetem Eisberg pro Gruppe</li><li>Ein Wut-Glas: Glas mit Deckel, Wasser, ein Löffel Glitzer und ein Schuss Spülmittel oder Glyzerin; Stoppuhr</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 2.`, 'Heft S. 2'],
    ['3–23', `<b>1.1 Mein Schaltpult.</b> Allein ausmalen, freiwillig zu zweit vergleichen. ${sag('Wer deine Knöpfe kennt, kann dich steuern. Wer sie selbst kennt, lässt sich nicht so leicht steuern.')}`, 'Buntstifte, Heft S. 3'],
    ['23–53', `<b>1.2 Der Wut-Eisberg.</b> Sie zeigen den Eisberg an der Tafel mit einem Beispiel. Gruppen ziehen Fall-Karten und legen Gefühle darunter, erklären einer anderen Gruppe. Dann allein den eigenen Eisberg ausmalen.`, 'Eisberg-Karten, A3, Heft S. 4'],
    ['53–73', `<b>1.3 Das Wut-Glas.</b> Vorhersage, dann schütteln, still zuschauen, Zeit stoppen. Zweite Runde: immer wieder anstoßen. Fragen: „Was stößt Wut im echten Leben immer wieder an?“`, 'Wut-Glas, Stoppuhr, Heft S. 5'],
    ['73–90', `<b>1.4 Gefühl okay, Tat zählt.</b> Paare kreuzen an, kurz besprechen.`, 'Heft S. 6'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 6'],
  ])}
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Beim Eisberg nur drei Fall-Karten pro Gruppe; den eigenen Eisberg zu Hause ausmalen. <b>Wenn die Klasse sehr unruhig ist:</b> Das Wut-Glas an den Anfang ziehen, es beruhigt die Klasse.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Auslöser kennen: Teil gängiger Anti-Aggressions- und Wut-Management-Programme (z. B. nach Raymond Novaco). · Wut-Eisberg: Wut als sekundäres Gefühl über Verletzung, Angst oder Scham, eine verbreitete Metapher in der Arbeit mit Jugendlichen. · Wut-Glas: Achtsamkeitswerkzeug („Glitzerglas“); Grübeln und Wiederkäuen halten Wut aufrecht. · Gefühl und Verhalten trennen: zentral in Programmen wie Faustlos oder „Coole Kids“.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Stopp, bevor es knallt <span>Doppelstunde · Heft S. 7–10</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen körperliche Frühwarnzeichen, üben vier Bremsstrategien, prüfen verbreitete Annahmen über Wut und lernen eine kühlende Atemübung.</p>
  <h3>Material</h3><ul><li>Heft S. 7–10</li><li>Tasten- und Auslöser-Karten (Kartenbogen S. 3), 1 Satz pro Paar</li><li>Raumseiten „Mythos“ und „Fakt“</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Wut in Zeitlupe.</b> Sie zeigen es einmal vor, dann Paare, je zweimal. Ankreuzen und die eigene Stopp-Zahl einkreisen.`, 'Heft S. 8'],
    ['23–58', `<b>2.2 Meine Fernbedienung.</b> Sie erklären die vier Tasten mit kleinen Beispielen. Paare üben mit Karten (15 Minuten). Danach erfindet jeder eine eigene Taste. ${sag('Raus ist keine Feigheit. Raus ist klug.')}`, 'Karten, Heft S. 9'],
    ['58–78', `<b>2.3 Mythos oder Fakt?</b> Sätze vorlesen, Seiten wählen, auflösen (Mythos: 1, 4, 7, 8; Fakt: 2, 3, 5, 6), dann ankreuzen.`, 'Heft S. 10'],
    ['78–90', `<b>2.4 Der kühle Atem.</b> Sie leiten an.`, 'Heft S. 10'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 10'],
  ])}
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Bei Mythos oder Fakt nur fünf Sätze; den kühlen Atem als Einstieg der nächsten Stunde nutzen.</div>
  <div class="box warn"><b>Darauf achten.</b> Bei „Wut in Zeitlupe“ gibt es keinen Körperkontakt; Abstand halten. „Raus“ als Strategie braucht eine Absprache in Ihrer Klasse: Wohin darf ein Schüler kurz gehen, und wie sagt er Bescheid?</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Frühwarnzeichen und Stopp-Strategien: Selbstkontrolltraining (z. B. „Stopp – Atmen – Denken – Handeln“) in Programmen zur Gewaltprävention. · Mythos Kissen-Boxen: Studien (u. a. Brad Bushman, 2002) zeigen, dass „Dampf ablassen“ durch Schlagen Wut eher verstärkt. · Kühler Atem: verlangsamtes Atmen mit langem Ausatmen beruhigt.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Streit lösen <span>Doppelstunde · Heft S. 11–14</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Fragen nach Interessen bessere Lösungen bringt, üben eine strukturierte Streitschlichtung und reflektieren ihren eigenen Konfliktstil.</p>
  <h3>Material</h3><ul><li>Heft S. 11–14</li><li>Rollenkarten Orange (Kartenbogen S. 4), eine Hälfte pro Person; Fall- und Rollenkarten Streitschlichtung (S. 5); fünf Tier-Plakate (S. 6–10)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 11.`, 'Heft S. 11'],
    ['3–23', `<b>3.1 Orangen-Experiment.</b> Paare, Rollen verdeckt, drei Minuten verhandeln. Dann Umfrage, wie es ausging; erst danach auflösen. ${sag('Wer nach dem Warum fragt, findet oft eine Lösung für beide.')} Danach allein die drei Zauberfrage-Fälle einkreisen.`, 'Rollenkarten, Heft S. 12'],
    ['23–63', `<b>3.2 Streitschlichtung.</b> Sie spielen die fünf Schritte einmal mit zwei Freiwilligen vor. Dann Dreiergruppen, drei Runden, jeder einmal Schlichter.`, 'Fall-Karten, Heft S. 13'],
    ['63–88', `<b>3.3 Konflikt-Tiere.</b> Plakate in fünf Ecken. Sie lesen die vier Situationen vor; die Schüler gehen in eine Ecke und kreuzen an. Kurz: Wann ist welches Tier sinnvoll?`, 'Tier-Plakate, Heft S. 14'],
    ['88–100', `<b>Kapitel-Check.</b>`, 'Heft S. 14'],
  ])}
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Bei der Streitschlichtung zwei statt drei Runden; die Konflikt-Tiere mit zwei Situationen.</div>
  <div class="box warn"><b>Darauf achten.</b> Für die Schlichtung Fälle von den Karten nehmen, keine echten Streits aus der Klasse. Echte Konflikte gehören zu den ausgebildeten Streitschlichtern oder zu Ihnen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Orangen-Experiment: klassisches Beispiel für interessenbasiertes Verhandeln (Harvard-Konzept, Roger Fisher und William Ury). · Streitschlichtung: Peer-Mediation nach dem bewährten Phasenmodell. · Konflikt-Tiere: die fünf Konfliktstile nach Kenneth Thomas und Ralph Kilmann (Konkurrieren, Vermeiden, Entgegenkommen, Kompromiss, Zusammenarbeiten), mit Tieren veranschaulicht.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Wieder gut machen <span>Doppelstunde · Heft S. 15–19</span></h2>
  <p><b>Ziel:</b> Die Schüler erkennen Eskalationsstufen, unterscheiden echte von falschen Entschuldigungen, kennen Formen der Wiedergutmachung und erleben ein Ritual, um Ärger loszulassen.</p>
  <h3>Material</h3><ul><li>Heft S. 15–19</li><li>Fünf Bodenblätter Konflikt-Treppe (Kartenbogen S. 11–15) und Fall-Karten (S. 16)</li><li>Kleine Steine oder Papier und eine Schale</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 15.`, 'Heft S. 15'],
    ['3–28', `<b>4.1 Konflikt-Treppe.</b> Treppe auf den Boden legen. Gruppen legen ihre Karten auf die Stufen, dann gemeinsam besprechen: Wer holt ab welcher Stufe Hilfe?`, 'Bodenblätter, Karten, Heft S. 16'],
    ['28–58', `<b>4.2 Echt oder falsch entschuldigt?</b> Paare kreuzen an (echt: 2, 4, 6). Sie stellen die vier Teile vor; dann üben Paare.`, 'Heft S. 17'],
    ['58–73', `<b>4.3 Wiedergutmachungs-Buffet.</b> Allein ankreuzen, zwei Schüler erzählen ihre Wahl.`, 'Heft S. 18'],
    ['73–90', `<b>4.4 Den Ärger-Stein ablegen.</b> Ruhige Musik, Sie leiten an; jeder legt seinen Stein in die Schale.`, 'Steine, Schale, Heft S. 19'],
    ['90–100', `<b>Kapitel-Check.</b>`, 'Heft S. 19'],
  ])}
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Das Wiedergutmachungs-Buffet weglassen; der Ärger-Stein bleibt als Abschluss.</div>
  <div class="box warn"><b>Darauf achten.</b> Beim Ärger-Stein verrät niemand seinen Ärger. Wer danach traurig wirkt, kurz und unauffällig ansprechen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Konflikt-Treppe: vereinfachte Eskalationsstufen nach Friedrich Glasl. · Entschuldigung: Bestandteile wirksamer Entschuldigungen (Verantwortung übernehmen, Bedauern, Wiedergutmachung, Veränderung). · Wiedergutmachung: Ansatz der restaurativen Praxis (Restorative Justice) in Schulen. · Ärger-Stein: symbolisches Ritual zum Loslassen.</div>
  <h3>Video (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-06-Aerger-Heft', 'Kompass #06 Ärger · Heft', HEFT_CSS + AERGER_CSS, heft()],
  ['Kompass-06-Aerger-Karten', 'Kompass #06 Ärger · Karten', KARTEN_CSS, karten()],
  ['Kompass-06-Aerger-Lehrer', 'Kompass #06 Ärger · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #06 · Ärger · für Lehrpersonen')],
]);
