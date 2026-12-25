// KOMPASS am iPad (24.12.2026): eine Doppelseite für Lehrpersonen. Vorderseite: die drei Klassenformate und wie man sie startet.
// Rückseite: welches kurze Spiel zu welchem Kapitel gehört, mit der Zahl oder dem Satz, über den man danach redet. Nur Deutsch.
//   node tools/kompass/digital.mjs [<zielordner>]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HIER, esc, kapitel, ausgeben, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox } from './basis.mjs';
import { KOMPASS_HEFTE } from '../../insel/src/lycee/kurs/kompass-daten.js';
import { ARCADE } from '../../insel/src/lycee/training/arcade.js';
import { KOPF } from '../../insel/src/lycee/training/kopf.js';
import { MENSCHEN } from '../../insel/src/lycee/training/menschen.js';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const SPIELE = { ...ARCADE, ...KOPF, ...MENSCHEN };
// Zuordnung aus dem Spiel selbst lesen, damit das Blatt nie davon abweicht
const PLAN = [...readFileSync(join(HIER, '..', '..', 'insel', 'src', 'lycee', 'training', 'index.js'), 'utf8').match(/const KAPITEL = \[(.*?)\]\.map/s)[1].matchAll(/'([^']+)'/g)].map((m) => m[1].split(' '));
const KAP = kapitel({ 1: ['Am iPad', ''], 2: ['', ''], 3: ['', ''], 4: ['', ''] });
const { lseite } = lehrerRahmen({ nr: '00–15', thema: 'Am iPad', KAP });
// Darüber reden: eine Frage je Spiel, ohne eine richtige Antwort
const FRAGE = {
  namen: 'Welcher Trick hat bei dir funktioniert?', abstand: 'Woran hast du gesehen, dass es zu nah war?', hofblick: 'Welche Situation hättest du fast übersehen?', blind: 'Welches Wort hat am meisten geholfen?',
  wette: 'Wo hast du dich unterschätzt, wo überschätzt?', abend: 'Was würdest du als Erstes verschieben?', wurf: 'Hast du lieber sicher geworfen oder weit?', woche: 'Was hast du weggelassen, und war das leicht?',
  koerper: 'Welche zwei Gefühle sehen sich ähnlich?', kuehl: 'Was hat dich am meisten geärgert, und was hast du dann getan?', ziehen: 'Welcher Gedanke war schwer loszulassen?', zweiter: 'Worauf hast du zuerst geachtet?',
  nochmal: 'Welcher Fehler hat dir weitergeholfen?', pumpe: 'Hast du anders gespielt, als die anderen zugeschaut haben?', echt: 'Welche Meldung hättest du fast geteilt?', imblick: 'Was hat dich herausgebracht, und was hat dich zurückgeholt?',
};
for (const id of new Set(PLAN.flat())) if (!SPIELE[id] || !FRAGE[id]) throw new Error('Spiel ohne Titel oder Frage: ' + id);

const CSS = `
.f3 { display: grid; gap: 2mm; flex: none; }
.fo { border: 0.4mm solid var(--f); border-radius: 3mm; display: grid; grid-template-columns: 44mm 1fr; overflow: hidden; }
.fo .li { background: var(--f); color: #fff; padding: 2.6mm 4mm; display: grid; align-content: start; gap: 1mm; font-size: 9pt; line-height: 1.35; }
.fo .li .e { font: 22pt/1 'Noto Color Emoji'; } .fo .li h2 { font-size: 14pt; line-height: 1.1; } .fo .li b { font-size: 9.4pt; }
.fo .re { padding: 3mm 4mm; } .fo ol { margin: 0; padding-left: 4.6mm; } .fo li { margin: .6mm 0; } .fo .danach { margin-top: 1.6mm; padding-top: 1.6mm; border-top: 0.3mm dashed var(--linie); } .fo .danach b { color: var(--f); }
table.zu { width: 100%; border-collapse: collapse; font-size: 8.7pt; line-height: 1.2; flex: none; } .zu th { text-align: left; font: 700 7.8pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--k); border-bottom: 0.5mm solid var(--k); padding: 1mm 1.4mm; }
.zu td { border-bottom: 0.3mm solid var(--linie); padding: 1.15mm 1.4mm; } .zu tr:nth-child(even) td { background: var(--sanft); } .zu td:first-child { font-weight: 700; white-space: nowrap; } .zu .e, .fr .e { font-family: 'Noto Color Emoji'; font-size: 9.5pt; margin-right: 1mm; }
.fr { display: grid; grid-template-columns: 1fr 1fr; gap: .9mm 5mm; font-size: 8.7pt; line-height: 1.25; } .fr div { display: grid; grid-template-columns: 6mm 1fr; } .fr b { color: var(--k); }
`;
const format = (f, e, t, daten, schritte, danach) => `<div class="fo" style="--f:${f}"><div class="li"><span class="e">${e}</span><h2>${t}</h2>${daten.map((d) => `<span>${d}</span>`).join('')}</div><div class="re"><ol>${schritte.map((s) => `<li>${s}</li>`).join('')}</ol><div class="danach"><b>Danach:</b> ${danach}</div></div></div>`;

const s1 = lseite(1, `<div class="l-band"><span class="nr">📱</span><div><h1>Kompass am iPad: vier Formate</h1><span class="unter">Annexe Junglinster · für alle 16 Hefte</span></div><span class="info">Ein Blatt<br>vorne wie, hinten wann</span></div>
  <p class="l-ziel"><b>So kommen Sie hin.</b> Im Spiel oben auf 🎟 tippen. Im Abschnitt „Kompass“ stehen die vier Knöpfe. In der Schule steht auch ein Bildschirm neben der Kompassrose in der Eingangshalle.</p>
  <div class="f3">
  ${format('#2f6db0', '🎯', 'Kompass-Training', ['<b>allein, 5 Minuten</b>', 'jede Person am eigenen iPad', 'am Ende eines Kapitels'], ['Das passende Spiel steht hinten auf diesem Blatt. Es startet auch von selbst als Auftakt im Kapitel.', 'Eine Runde dauert 1 bis 2 Minuten. Zwei Runden reichen: eine zum Verstehen, eine mit Plan.', 'Am Ende steht ein Satz aus dem eigenen Spiel. Er kommt im Heft in den Streifen „Jetzt am iPad“.'], `zu zweit vergleichen. ${lsag('Was zeigt dein Spiel, und stimmt das auch im Alltag?')}`)}
  ${format('#a8562f', '🏆', 'Klassen-Quiz', ['<b>ganze Klasse, 15 Minuten</b>', 'nur ein Gerät an der Tafel', 'zum Wiederholen'], ['Zwei bis vier Teams bilden, Heft auswählen.', 'Bei Wissensfragen setzt jedes Team 1 bis 3 Punkte: Wie sicher sind wir?', 'Beim Versuch sagen die Teams voraus, was gleich im Raum passiert. Dann wird es ausprobiert.', 'Beim Klassen-Tipp gibt es keine richtige Antwort. Die Teams schätzen, wie die Klasse entscheidet.'], 'die Wechsel-Frage auf der Tafel. Zwei Personen mit verschiedener Meinung sagen je einen Satz.')}
  ${format('#1f7566', '🔐', 'Vier Schlösser', ['<b>2 bis 4 Personen, 10 bis 15 Minuten</b>', 'jede Person mit eigenem iPad', 'für Freundschaft, Respekt, Ärger, Neu hier'], ['Eine Person legt die Runde an und liest die vierstellige Zahl vor. Die anderen tippen auf „Mit Zahl mitmachen“ und wählen ihren Platz.', 'So sitzen, dass niemand den Bildschirm der anderen sieht. Zeigen ist nicht erlaubt.', 'Vier Schlösser üben vier Dinge: genau erklären, genau nachfragen, sich einigen, bei der Sache bleiben. Nach einer Minute gibt es einen Tipp.'], 'Jede Person bekommt eine andere Frage auf den Bildschirm und liest sie der Gruppe vor.')}
  ${format('#8d6418', '⚖️', 'Zwickmühlen-Ecken', ['<b>ganze Klasse, 10 Minuten</b>', 'nur ein Gerät an der Tafel', 'wenn alle das Kapitel gespielt haben'], ['Heft und Kapitel wählen. Es ist dieselbe Zwickmühle, die jede Person vorher allein entschieden hat.', 'Jeder geht in seine Ecke und sagt einen Satz. Eine Person tippt die Zahlen ein.', 'Dann erscheint die Wechsel-Frage. Wer anders denkt, wechselt. Die Tafel zeigt vorher und nachher.'], 'die drei Fragen auf der Tafel. Es gibt keine richtige Antwort. Wer allein in einer Ecke steht, darf zuerst reden, muss aber nicht.')}
  </div>
  <div class="l-zwei">
    ${lbox('Damit es Unterricht bleibt', ['Vorher sagen, worauf alle achten sollen. Ein Satz genügt.', 'Nach dem Spiel die iPads umdrehen, dann reden.', 'Spielen bringt keine Jetons. Die gibt es nur für die Kapitel.'])}
    ${lbox('Darauf achten', ['Punkte und Zeiten nicht vor der Klasse vergleichen. Es zählt der eigene Fortschritt.', 'Wer Zeitdruck schlecht verträgt: In den Einstellungen gibt es „ohne Zeitdruck“.', 'Eine Zahl aus dem Spiel ist ein Gesprächsanlass, keine Diagnose.'], 'warn')}
  </div>`);

const s2 = lseite(1, `<div class="l-band"><span class="nr">🧭</span><div><h1>Welches Spiel zu welchem Kapitel?</h1><span class="unter">Kompass-Training · eine Runde dauert 1 bis 2 Minuten</span></div><span class="info">16 Spiele<br>je fünf Stufen</span></div>
  <table class="zu"><thead><tr><th>Heft</th>${[1, 2, 3, 4].map((i) => `<th>Kapitel ${i}</th>`).join('')}</tr></thead><tbody>${KOMPASS_HEFTE.map(([h, n], i) => `<tr><td>#${h} ${esc(n)}</td>${PLAN[i].map((id) => `<td><span class="e">${SPIELE[id].sy}</span>${esc(SPIELE[id].titel)}</td>`).join('')}</tr>`).join('')}</tbody></table>
  ${lbox('Eine Frage danach', `</p><div class="fr">${Object.keys(FRAGE).map((id) => `<div><span class="e">${SPIELE[id].sy}</span><span><b>${esc(SPIELE[id].titel)}:</b> ${FRAGE[id]}</span></div>`).join('')}</div><p>`, 'weiss')}
  ${lbox('Eine Stunde mit iPad, zum Beispiel', `</p>${lablauf([['0–5', 'Vorhersage: Was wird mir im Spiel schwerfallen? Kurz notieren.', 'still'], ['5–35', 'Zwei Übungen aus dem Heft.', 'Heft'], ['35–42', 'Zwei Runden Training. Den Satz aus dem Spiel in den Streifen schreiben.', 'iPad'], ['42–50', 'iPads umdrehen. Zu zweit die Frage oben, dann zwei Stimmen in der Klasse.', 'Gespräch']])}<p>`, 'leise')}`);

await ausgeben(ZIEL, [['Kompass-Extra-Am-iPad', 'Kompass Extra · Am iPad', LEHRERHEFT_CSS + CSS, s1 + s2]], { heft: 'extra-am-ipad' });
