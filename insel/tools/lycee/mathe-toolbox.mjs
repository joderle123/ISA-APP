// Mathe-Pilot aus dem Spiel „Annexe Junglinster“ als Toolbox-Blätter (PDF): src/data/blaetter/mathe-3.json.
// Jedes Spielblatt (insel/src/lycee/mathe.js) wird ein Arbeitsblatt: Merkkasten „So geht's“ mit Beispiel,
// zwei Aufgabenreihen mit festen Zahlen (Stufe 1 und 2), Kästchen für Nebenrechnungen, Lehrerseite mit Lösungen.
// Feste Startwerte → das Blatt bleibt beim nächsten Bauen gleich. Im Spiel gibt es dieselben Blätter mit immer neuen Zahlen.
// Aufruf (aus isa-app): node insel/tools/lycee/mathe-toolbox.mjs
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { MATHE, matheBlatt } from '../../src/lycee/mathe.js'
import { BLATT_FR, aufgabeFr } from './mathe-fr.mjs'
import { zeichnung } from './mathe-zeichnungen.mjs'
import { FEHLER } from './mathe-fehler.mjs'
import { i18nPlugin } from '../i18n/einsetzen.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
// mathe-3.json: die ersten 21 Blätter, Reihenfolge und ids fest (Blattnummern!). mathe-4.json: alle weiteren; neue nur ans Ende von REIHE2.
const ZIEL = join(ROOT, 'src/data/blaetter/mathe-3.json'), ZIEL2 = join(ROOT, 'src/data/blaetter/mathe-4.json')
const REIHE1 = 'm1-stellen m1-nachbarn m1-vergleichen m1-runden m2-plus m2-minus m2-ergaenzen m2-schriftlich m3-einmaleins m3-geteilt m3-zehner m3-sach m4-euro m4-einkaufen m4-rueckgeld m5-laengen m5-zeit m5-stunden m6-brueche m6-prozent m6-flaeche'.split(' ')
// Französisch: dieselbe Datei mit eingesetztem Wörterbuch des Spiels
const { build } = createRequire(join(ROOT, 'insel', 'package.json'))('esbuild')
const frBau = await build({ entryPoints: [join(ROOT, 'insel/src/lycee/mathe.js')], bundle: true, write: false, format: 'esm', plugins: [i18nPlugin('fr')] })
const { MATHE: MATHE_F, matheBlatt: matheBlattF } = await import('data:text/javascript;base64,' + Buffer.from(frBau.outputFiles[0].text).toString('base64'))
const kurs = (m, f) => (m.kurz ? 'Technique ' + m.kurz : (f ? 'module ' : 'Modul ') + m.nr)

const THEMA2 = [[/^m[1236]-(stellen|nachb|vergl|runden|million|mal10|plus$|minus|ergaenz|schrift)|^m3-(ein|get|zeh|sach)|^t-vorteil|teilbar|kgv|^m6-prozent|rabatt|prozent3|zinsen|dreisatz|antiprop/, 'rechnen'], [/^m4-(euro|ein|rueck)|^m2-dez|^m2-komma|^m3-dez/, 'dezimalzahlen'], [/^m5-(laeng|zeit|stund)|liter|einheiten|temperatur/, 'groessen'], [/bruech|bruch|kuerzen/, 'brueche'], [/flaeche|dreieck|vierecke|kreis|volumen|koerper|pythag|winkel/, 'geometrie']]
const thema = (id) => (THEMA2.find(([r]) => r.test(id)) || [0, 'rechnen'])[1]
const BILD = { rechnen: 'icon:math-symbols', dezimalzahlen: 'icon:decimal', groessen: 'icon:ruler', brueche: 'icon:pizza', geometrie: 'icon:angle' }
const BILD1 = { 1: 'icon:abacus', 2: 'icon:math-symbols', 3: 'icon:math', 4: 'icon:coin-euro', 5: 'icon:ruler', 6: 'icon:pizza' }

// Text für das Päckchen: Lücke ___ bleibt, ◻ wird Kästchen [], Brüche a/b mit Bruchstrich.
const zeile = (a) => a.t.replace('◻', '[]').replace(/\b(\d+)\/(\d+)\b/g, '#$1/$2#')
const loesung = (a) => (Array.isArray(a.a) ? a.a.join(' | ') : a.a)
const anweisung = (aufg, fr) => (aufg.some((a) => a.a === 'ja' || (a.a || [])[0] === 'ja') ? (fr ? 'La division tombe-t-elle juste ? Écris oui ou non dans la case.' : 'Geht es ohne Rest? Schreib ja oder nein in das Kästchen.') : aufg.some((a) => a.wahl) && aufg.some((a) => !a.wahl) ? (fr ? 'Calcule. Dans les cases vides, écris <, = ou >.' : 'Rechne. In die leeren Kästchen kommt <, = oder >.') : aufg.some((a) => a.wahl) ? (fr ? 'Écris <, = ou >.' : 'Setze <, = oder > ein.') : aufg.some((a) => a.t.length > 40) ? (fr ? 'Lis bien et calcule. Écris la réponse sur la ligne.' : 'Lies genau und rechne. Schreib die Antwort auf die Linie.') : (fr ? 'Calcule. Écris le résultat sur la ligne.' : 'Rechne. Schreib die Lösung auf die Linie.'))
const spalten = (aufg, fr) => { const l = Math.max(...aufg.map((a) => zeile(a).length), ...fr.map((x) => x.length)); return l > 40 ? 1 : l > 22 ? 2 : 3 }
const frLs = (x) => x.replace(/\bja\b/g, 'oui').replace(/\bnein\b/g, 'non')
const abc = (i) => String.fromCharCode(97 + i)

const alleIds = [...new Set(MATHE.flatMap((m) => m.blaetter.map((b) => b.id)))], out = {}
for (const id of alleIds) {
  {
    const kurse = MATHE.filter((x) => x.blaetter.some((b) => b.id === id)), m = kurse[0], b = m.blaetter.find((x) => x.id === id), mF = MATHE_F.find((x) => x.nr === m.nr), bF = mF.blaetter.find((x) => x.id === id)
    const altNr = REIHE1.includes(id) ? +id[1] : 0, altPos = REIHE1.filter((x) => +x[1] === altNr).indexOf(id), zahlen = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7)
    const [w1, w2] = altNr ? [1000 + altNr * 100 + altPos, 5000 + altNr * 100 + altPos] : [20000 + zahlen, 50000 + zahlen]
    const eng = zeichnung(id, false).length && matheBlatt(m.nr, id, w1).aufgaben.some((a) => a.t.length > 30)   // mit Zeichnung: 6 Aufgaben je Reihe, damit alles auf eine Seite passt
    const kurz = (l) => (eng ? l.slice(0, 6) : l)
    const auswahl = (l) => { const n = Math.min(eng ? 6 : 8, l.length); return Array.from({ length: n }, (_, i) => l[Math.round(i * (l.length - 1) / Math.max(1, n - 1))]) }   // über die ganze Reihe verteilt (auch die schwereren)
    const s1 = kurz(matheBlatt(m.nr, id, w1).aufgaben), s2 = auswahl(matheBlatt(m.nr, id, w2).aufgaben)
    const f1 = altNr ? s1.map((a) => aufgabeFr(zeile(a))) : kurz(matheBlattF(m.nr, id, w1).aufgaben).map(zeile), f2 = altNr ? s2.map((a) => aufgabeFr(zeile(a))) : auswahl(matheBlattF(m.nr, id, w2).aufgaben).map(zeile)
    const fr = altNr ? BLATT_FR[id] : { titel: bF.titel, ...bF.erkl }, mfr = mF
    const wo = (f) => kurse.map((x) => kurs(x, f)).join(', ')
    const inhalt = (f) => ({
      titel: f ? fr.titel : b.titel,
      untertitel: f ? 'Entraînement maths ' + wo(true) + ' – aussi dans le jeu Annexe Junglinster' : 'Mathe-Training ' + wo(false) + ' – auch im Spiel Annexe Junglinster',
      bausteine: [
        { art: 'spalten', verhaeltnis: '2:1', links: [{ art: 'info', symbol: 'merke', titel: f ? 'Comment faire' : 'So geht’s', text: f ? fr.idee : b.erkl.idee, punkte: f ? fr.schritte : b.erkl.schritte }],
          rechts: [{ art: 'info', symbol: 'tipp', titel: f ? 'Exemple' : 'Beispiel', text: f ? fr.beispiel : b.erkl.beispiel }] },
        ...zeichnung(id, f),
        { art: 'aufgabe', stufe: 1, text: anweisung(s1, f) },
        { art: 'paeckchen', items: f ? f1 : s1.map(zeile), spalten: spalten(s1, f1), buchstaben: true },
        { art: 'aufgabe', stufe: 2, text: f ? 'Encore une fois – avec de nouveaux nombres. Tu y arrives sans aide ?' : 'Noch einmal – mit neuen Zahlen. Schaffst du es ohne Hilfe?' },
        { art: 'paeckchen', items: f ? f2 : s2.map(zeile), spalten: spalten(s2, f2), buchstaben: true },
        { art: 'kaestchen', zeilen: 5, label: f ? 'Place pour les calculs' : 'Platz für Nebenrechnungen' },
      ],
      lehrer: f ? {
        ziel: 'Les jeunes s’entraînent : ' + mfr.ziele.join(', ') + '. Cette fiche : « ' + fr.titel + ' ».',
        ablauf: [
          'Lire ensemble l’encadré « Comment faire » et calculer l’exemple au tableau.',
          'Série 1 seul ou à deux. En cas de blocage, regarder l’encadré.',
          'Série 2 sans aide. Ensuite, comparer soi-même avec la solution.',
          'Pour s’entraîner davantage : dans le jeu « Annexe Junglinster », la même fiche à sa place, avec toujours de nouveaux nombres.',
        ],
        hintergrund: 'Cette fiche fait partie de : ' + wo(true) + '. ' + (kurse.some((x) => x.kurz) ? 'Technique : ordre établi d’après le programme officiel de mathématiques du cycle inférieur (men.public.lu). ' : '') + '' + (FEHLER[id] ? 'Erreur fréquente : ' + FEHLER[id][1] + ' ' : 'Faire estimer le résultat avant de calculer : une erreur se voit alors tout de suite. ') + 'Une courte explication, un exemple, beaucoup d’exercices du même type : répéter à petits pas donne de l’assurance. Dans le jeu, une astuce apparaît après une mauvaise réponse ; sur papier, c’est l’enseignant qui prend ce rôle.',
        differenzierung: { leichter: 'Seulement la série 1 ; recopier l’exemple à côté.', schwerer: 'Inventer ses propres exercices du même type et les échanger.' },
        loesungen: ['1) ' + s1.map((a, i) => abc(i) + ') ' + frLs(loesung(a))).join(' · '), '2) ' + s2.map((a, i) => abc(i) + ') ' + frLs(loesung(a))).join(' · ')],
      } : {
        ziel: 'Die Jugendlichen üben: ' + m.ziele.join(', ') + '. Dieses Blatt: „' + b.titel + '“.',
        ablauf: [
          'Merkkasten „So geht’s“ gemeinsam lesen und das Beispiel an der Tafel vorrechnen.',
          'Reihe 1 allein oder zu zweit. Wer nicht weiterkommt, schaut in den Merkkasten.',
          'Reihe 2 ohne Hilfe. Danach selbst mit der Lösung vergleichen.',
          'Mehr Übung: Im Spiel „Annexe Junglinster“ am eigenen Platz dasselbe Blatt mit immer neuen Zahlen.',
        ],
        hintergrund: 'Dieses Blatt gehört zu: ' + wo(false) + '. ' + (kurse.some((x) => x.kurz) ? 'Technique: eingeteilt nach dem offiziellen Mathe-Programm für den cycle inférieur (men.public.lu). ' : '') + '' + (FEHLER[id] ? 'Typischer Fehler: ' + FEHLER[id][0] + ' ' : 'Vor dem Rechnen kurz schätzen lassen: So fällt ein falsches Ergebnis sofort auf. ') + 'Kurze Erklärung, ein Beispiel, viele gleichartige Aufgaben: Wiederholung mit kleinen Schritten gibt Sicherheit. Im Spiel erscheint bei einer falschen Antwort ein Tipp; auf Papier übernimmt das die Lehrperson.',
        differenzierung: { leichter: 'Nur Reihe 1; das Beispiel daneben abschreiben lassen.', schwerer: 'Eigene Aufgaben in derselben Art erfinden und tauschen.' },
        loesungen: ['1) ' + s1.map((a, i) => abc(i) + ') ' + loesung(a)).join(' · '), '2) ' + s2.map((a, i) => abc(i) + ') ' + loesung(a)).join(' · ')],
      },
    })
    out[id] = {
      id: 'annexe-mathe-' + id,
      bereich: 'mathe',
      thema: altNr === 4 ? 'dezimalzahlen' : thema(id),
      stufen: ['ES'],
      sozialform: ['einzeln'],
      dauer: '20–30 Min.',
      eldib: [],
      schlagworte: ['Annexe Junglinster', 'Mathe-Training', ...kurse.map((x) => kurs(x)), m.titel, b.titel],
      bild: altNr ? BILD1[altNr] : BILD[thema(id)],
      de: inhalt(false),
      fr: inhalt(true),
    }
  }
}
const REIHE2 = alleIds.filter((id) => !REIHE1.includes(id))
for (const [ziel, reihe] of [[ZIEL, REIHE1], [ZIEL2, REIHE2]]) { writeFileSync(ziel, JSON.stringify(reihe.map((id) => out[id]), null, 2) + '\n'); console.log('✓ ' + ziel.replace(ROOT + '/', '') + ': ' + reihe.length + ' Blätter') }
