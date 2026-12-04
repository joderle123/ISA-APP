# Prüfungs-Training je Modul – Anleitung für die Modul-Dateien (pt-*.js)

Auftrag: Für die drei Hauptfächer (Deutsch, Mathe, Français) gibt es je Modul 1–9 ein Prüfungs-Training im Spiel
„Annexe Junglinster“, in der Qualität von TEST-FR1 („Prêt pour le test !“, `fr1.js`). Die Lern-Mechanik steckt in
`pruefung.js` (nicht ändern). Je Modul gibt es **eine** Daten-Datei `pt-<fach><nr>.js` (z. B. `pt-ma3.js`, `pt-de5.js`,
`pt-fr2.js`), die nur Inhalte liefert. **Vorbilder: `pt-ma1.js` (Mathe) und `pt-de1.js` (Sprache).** Erst beide ganz lesen.

## Was die Schülerin / der Schüler erlebt
Übersicht mit „Dein Gegner: DER TEST · Modul N“ (60 Punkte) → Weg aus 5–7 **Etappen = die Teile des Tests**.
Jede Etappe: ① Lernen (Regel für Regel: Erklärung, Beispiel, „So fragt der Test“, Achtung; nach jeder Regel gleich
2–3 Aufgaben) → ② Üben (8 gemischte Aufgaben mit Tipp und Erklärung, Fehler kommen wieder) → ③ Wie im Test (ohne Hilfe,
mit Punkten, ab 75 % geschafft). Am Ende der Probe-Test (alle Etappen, 60 Punkte, ab 45 besiegt). Lernkarten mit
Kästen 0–3: Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben/rechnen (wie im Test,
dort wird immer Stufe 3 erzeugt).

## Datenformat (genau so)
```js
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, textKasten, hoerKnopf, … } from './pruefung-hilfe.js';
export default {
  code: 'TEST-MA3', fach: 'ma' | 'de' | 'fr', nr: 3, titel: 'kurzer Titel (wie das Modulheft)', thema: 'Themen in einer Zeile',
  a1: '#hex', a2: '#hex', sprache: 'de' | 'fr',
  etappen: [E1, E2, …],                       // 5–7 Etappen, Summe der punkte = 60 (wird geprüft)
  fragen: ['Gesprächsfrage 1', 'Gesprächsfrage 2'],
  belohnung: ['Name „…“', { art: 'kopf', sy: '🎓', wert: 'cap', farbe: '#hex' }],   // Garderobe-Teil
};
// Etappe
{ id: 'kurz', t: 'Titel', sy: '🔢', farbe: '#hex', ex: 'Teil 1', punkte: 10,
  imTest: [['Consigne wie im Test'], …],                       // Français: [['Consigne française', 'deutsche Übersetzung'], …]
  regeln: [{ t: 'Regel-Titel', kurz: 'Ein Satz fürs Lernblatt (HTML erlaubt)', html: () => '…', aufgaben: ['kartenId', 'kartenId'] }, …],   // 3–4 Regeln
  karten: { kartenId: { t: 'Name der Lernkarte', gen: (b) => Aufgabe }, … },   // 4–8 Karten
  test: () => [['kartenId', Punkte], …],                     // Summe = punkte der Etappe; Karten dürfen mehrfach vorkommen
  spiel: { t: 'Name-Blitz', sy: '⚡', was: 'Ein Satz', karten: ['id', …] },   // optional, bei 2–3 Etappen je Modul
}
```
**Aufgabe** (Rückgabe von `gen(b)`), drei Typen:
- `{ typ: 'wahl', frage, optionen: [...], richtig: 'String', warum }` – Einzelwahl. `mehrfach: true` + `richtig: [..]` = mehrere ankreuzen.
- `{ typ: 'tippen', frage, loesungen: ['Muster', 'Variante', …], warum, zahl: true|false, vor?, nach?, breit?, muster?, aehnlich? }`
  `zahl: true` vergleicht Zahlen (3,5 = 3,50; 1.000 = 1000). `vor`/`nach` stehen links/rechts vom Feld (Lückensatz).
  Bei Lückensätzen ist `frage` nur der Hinweis („Ergänze das Verb **lire**.“) – der Satz steht in vor/nach (siehe `TL` in pt-de1.js).
- `{ typ: 'kacheln', frage, kacheln: [gemischt], folge: [richtige Reihenfolge], loesungen: ['a b c', 'andere richtige Reihenfolge'], warum }`
Weitere Felder: `bild` (SVG/HTML über der Frage), `text` (Lesetext-Kasten, `textKasten`), `consigne: ['…'] / ['fr', 'de']`, `hoer: 'Text'` (🔊 neben der Frage, Français).

**Pflicht für jede Aufgabe:** `warum` = kurze Erklärung mit der richtigen Lösung (wird bei Fehlern gezeigt).
Stufe 0 immer `wahl` (für Blitz-Spiele: Einzelwahl mit 3–4 Optionen). Ab Stufe 2 (oder 1) selbst schreiben/rechnen, wo das im Test so verlangt wird.
Gute **falsche Optionen** = typische Fehler (Übertrag vergessen, Komma falsch, falsche Endung, „halb sieben“ statt „halb acht“ …), nie Unsinn.
Jede Karte erzeugt **viele verschiedene** Aufgaben: Mathe mit Zufallszahlen (`ganz`, `zufall`), Sprache mit Pools ≥ 6 Einträgen.

## Inhalte
- Quelle: das Modulheft. Mathe: `tools/hefte/daten/mathe-programm.json` (Modul N: themen → lektionen mit erklaerung, merksatz,
  musterl, aufgaben) und `tools/hefte/inhalt/mathe-mN.mjs`. Deutsch: `tools/hefte/inhalt/deutsch-mN.mjs`. Français:
  `tools/hefte/inhalt/franzoesisch-mN.mjs` (Lektionen mit regel/lesen/hoeren/ueben/schreiben). Die Etappen decken die
  Grammatik/Themen des Moduls ab, so wie ein Modultest sie prüft.
- **Mathe:** 5–6 Etappen nach den Themen des Moduls (Rechnen, Größen, Geometrie …). Bilder als SVG (Helfer `zahlenstrahl`,
  `stellentafel`, `uhr`, `lineal`, `figur`, `kreisMass`, `spaltenRechnung`, `tabelle`; eigene SVGs mit `class="pt-svg"` und
  **weißem Hintergrund-Rechteck**, dunkle Schrift #1d2233). Zahlen immer mit `zahl(n)` / `zahl(x, 2)` formatieren (1.000.000 und 3,5).
- **Deutsch / Français:** 5–7 Etappen: 3–5 Grammatik-/Wortschatz-Etappen des Moduls, **eine Lese-Etappe** (Pool von 4–5 kurzen
  Texten, je 5–6 richtig/falsch-Sätze und 3 Fragen; drei Aufgaben hintereinander zum selben Text – siehe `leseText` in pt-de1.js)
  und **eine Schreib-Etappe** „Mein Text“ (`schreiben: { consigne, merken, felder: [{ id, frage, vor, nach?, beispiele, muss }] }`,
  6–8 Felder, Punkte = Anzahl Felder; siehe E7 in pt-de1.js). Das Schreibthema passt zum Modul (z. B. Postkarte, Einladung, Meinung mit „weil“).
- **Français:** `sprache: 'fr'`. Alles, was getestet wird (Sätze, Optionen, Lösungen, Lesetexte), ist **Französisch**.
  Erklärungen (`html`, `kurz`, `warum`, `frage`-Hinweise wie „Ergänze …“) sind **Deutsch** mit französischen Beispielen
  (so wie in TEST-FR1, `fr1.js`/`fr1-daten.js` – kurz ansehen). Consignes immer zweisprachig: `['Complète avec le bon verbe.', 'Ergänze das richtige Verb.']`.
  Französische Beispielsätze in den Regeln bekommen einen 🔊-Knopf: `hoerKnopf('Je suis au collège.')`. Akzente korrekt (é è ê à ç ’).
  Bei Lesetexten `hoer: text` nicht nötig.

## Sprache und Stil
- Für Jugendliche der Voie de préparation (Niveau A1–B1, viele Mehrsprachige): kurze Sätze, du-Form, klar, freundlich.
  **Keine „coole“ Jugendsprache**, keine Witze auf Kosten anderer. Fachbegriffe immer erklären.
- Namen und Personen nur **ausgedacht** (Sam, Lina, Yusuf, Mia, Noah, Ben, Amira, Sara, Malik, Jade, Chloé, Lio, Nele …), Orte in Luxemburg sind ok.
- Keine echten Personendaten, keine Adressen/Telefonnummern.

## Technische Regeln (wichtig – sonst kaputt auf alten iPads, Safari 14)
- Keine Regex-Lookbehinds `(?<=…)` / `(?<!…)`. Keine neuen Browser-APIs. Nur `import` aus `./pruefung-hilfe.js`.
- Emojis nur alte (Unicode ≤ 12): z. B. 🔢 📏 📐 🧮 💶 🕒 📖 ✍️ 🗺 🎯 ⚡ 🧠 🌍 🏠 🍽 ⚽ 🎵 ✉️ 📱. **Nicht**: 🫠 🫣 🫶 🫱 🪪 🛟 🫧 🪫 🟰 🥲 🥹 🫀 🛝 🩻 und alles mit 🫀–🫸 / 🪪–🪼.
- `esc()` für Text in HTML, der Sonderzeichen enthalten kann. Kein `undefined`/`NaN` in Texten.
- Nichts außer der eigenen pt-Datei ändern (Registrierung macht die Hauptsitzung).

## Prüfen (Pflicht, bis alles grün ist)
```
cd /home/user/isa-app/insel
node tests/pt-daten-check.mjs pt-ma3          # erzeugt jede Karte auf jeder Stufe 150× und prüft sie
node -e "import('./src/lycee/kurs/pt-ma3.js').then(({default:d})=>{const t=x=>String(x??'').replace(/<[^>]+>/g,'');for(const E of d.etappen){if(E.schreiben)continue;for(const [k,K] of Object.entries(E.karten))for(const b of [0,3]){const A=K.gen(b);console.log(E.id+':'+k+' b'+b+' | '+t(A.frage)+' | '+(A.typ==='wahl'?A.optionen.join(' / ')+' ✓'+A.richtig:A.typ==='kacheln'?A.folge.join(' '):(A.loesungen||[]).slice(0,2).join(' // '))+' | '+t(A.warum))}}})"
```
Die zweite Zeile druckt Beispiele – **lies sie kritisch** (stimmt jede Lösung? sind falsche Optionen wirklich falsch?
gibt es mehrere richtige Antworten? Rechtschreibung?). Keinen Browser-Test starten.
