# Kompass – Skills-Kurs Jahr 1 (Hefte #00–#08)

Jedes Heft hat **vier Kapitel à Doppelstunde** und wird als drei PDFs gebaut: Schülerheft, Kartenbögen, Ablauf für Lehrpersonen.

```
node tools/kompass/<heft>.mjs [<zielordner>]      # Standard: offline/kompass
npx tsx --tsconfig tsconfig.scripts.json tools/kompass/peeps-export.tsx [<heft>]   # Figuren neu erzeugen
```

| Datei | Inhalt |
|---|---|
| `basis.mjs` | Schriften, Kapitelfarben, Grundstil, Bausteine (`ueb`, `aktion`, `wissen`, `check`, `vorhersage`, `feld` …), Kartenbögen, Lehrer-Stil, PDF-Ausgabe mit Überlaufprüfung |
| `videos.mjs` | geprüfte YouTube-Videos für alle Hefte (`vid(schlüssel, wozu)`) |
| `peeps-export.tsx` | gezeichnete Figuren (Open Peeps, CC0), eine Liste je Heft → `peeps-<heft>.json` |
| `neu.mjs` #00 · `ich.mjs` (+ `ich-daten.mjs`) #01 · `gefuehle.mjs` #02 · `druck.mjs` #03 · `gedanken.mjs` #04 · `grenzen.mjs` #05 · `aerger.mjs` #06 · `netz.mjs` #07 · `akku.mjs` #08 · `mobbing.mjs` #10 | ein Generator je Heft |
| `wald.mjs` | Extra: Achtsam im Wald (DE/EN/FR) |

## Vorgehen (Muster: #01 Kapitel 1, von der Lehrperson als Prototyp bestätigt)

- Die Themen bleiben, die Inhalte werden **nicht** aus REAL TALK übernommen, sondern neu aus bewährten pädagogischen Methoden gebaut.
- Jede Übung ist eine **Aktivität mit klaren Schritten** (Spiel, Aufstellung, Karten legen, Experiment, Rollenspiel, Stationen). Viel Bewegung, kurze Phasen, Aufmerksamkeit halten.
- **Wenig Schreiben**: einkreisen, ankreuzen, Zahl eintragen, malen, zeichnen. Keine offenen Reflexionsfragen („Das nehme ich mit“ funktioniert nicht).
- Pro Kapitel mindestens ein **Experiment mit Vorhersage** und eine **Achtsamkeits- oder größere Übung**.
- Keine Buchstaben-Codes, keine Geschichten, keine Tanks, keine „Akte“-Rahmung. Bunt, mit gezeichneten Figuren.
- Abschluss jedes Kapitels: **Kapitel-Check** (drei Sätze, 😀 😐 🙁).
- Lehrerteil je Kapitel: Ziel, Material, Zeitplan 0–100 Min mit „sag“-Sätzen, Wenn die Zeit knapp ist, Darauf achten, Hintergrund mit Quellen, Videos.
- Fiktive Namen, keine echten Schülerdaten.

## Stand und Plan

| Heft | Kapitel | Stand |
|---|---|---|
| #00 Neu hier | Wer ist hier? · Wie wollen wir sein? · Wer hilft mir? · Wir als Klasse | gebaut |
| #01 Ich | Wer bin ich? · Was brauche ich? · Was kann ich? · Was ist mir wichtig? | gebaut; 1.4 seit 7.12.2026 „Ruhe oder Lärm?“ (still, jeder für sich – „laut gegen leise“ klappte in introvertierten Klassen nicht) |
| #02 Gefühle | Was fühle ich? · Wo spüre ich es? · Was mache ich damit? · Wie geht es den anderen? | gebaut |
| #03 Druck | Was stresst mich? · Was passiert bei Stress? · Plan statt Panik · Prüfung? Ich bin bereit | gebaut |
| #04 Gedanken | Was denke ich? · Gedanke, Gefühl, Handlung · Gedanken prüfen · Mein innerer Trainer | gebaut |
| #05 Grenzen | Meine Grenzen spüren · Nein sagen · Gruppendruck · Grenzen der anderen | gebaut |
| #06 Ärger | Wut verstehen · Stopp, bevor es knallt · Streit lösen · Wieder gut machen | gebaut |
| #07 Netz | Ich im Netz · Echt oder fake? · Miteinander im Netz · Sicher unterwegs | gebaut |
| #08 Akku | Schlaf · Bewegen und essen · Pausen und Handy · Kraft tanken | gebaut |
| #09 Freundschaft | Was ist ein guter Freund? · Freunde finden · Wenn es kriselt · Freundschaft oder Druck? | gebaut 7.12.2026 (`freundschaft.mjs`, Muster #10) |
| #10 Mobbing | Was ist Mobbing? · Wenn es mich trifft · Hinschauen und handeln · Mobbing im Netz | gebaut, Pilot für die neuen Themen #09–#15 (Figuren aus `peeps-grenzen`, `peeps-netz`, `peeps-gefuehle`; Kim aus Papier statt einer Person in der Opferrolle) |
| #11 Selbstwert | Was mag ich an mir? · Mut im Alltag · Fehler machen dürfen · Ich und die Bilder im Netz | gebaut 7.12.2026 (`selbstwert.mjs`, Muster #10) |
| #12 Fokus | Was lenkt mich ab? · Eins nach dem anderen · Dranbleiben · Mein Lernplatz | gebaut 7.12.2026 (`fokus.mjs`, Muster #10) |
| #13 Respekt | Alle anders · Vorurteile erkennen · Mich hineinversetzen · Respektvoll reden | gebaut 7.12.2026 (`respekt.mjs`, Muster #10) |
| #14 Risiko | Mutprobe oder Risiko? · Rauchen, Vapen, Alkohol · Gaming und Glücksspiel · Nein sagen und dazugehören | gebaut 7.12.2026 (`risiko.mjs`, Muster #10) |
| #15 Zukunft | Was kann ich gut? · Ziele erreichen · Berufe entdecken · Mich vorstellen | gebaut 7.12.2026 (`zukunft.mjs`, Muster #10) |

## Vertiefung im Spiel Annexe Junglinster (gebaut für alle 36 Kapitel)

Im Spiel steht im 🎟-Fenster der Abschnitt „🧭 Kompass · Vertiefung im Spiel“: alle Kapitel der Hefte #00–#08, ohne Code startbar.
Jedes Kapitel ist ein eigenes kurzes Spiel nach demselben Vorgehen wie das Heft, ohne Jugendsprache:

- ein **Experiment mit Vorhersage**, das die Schülerin oder der Schüler selbst misst (z. B. Gruppendruck mit Linien nach Asch, Stopp-Spiel, Teilen oder nehmen, Nähe-Test, Laune vor und nach einem Danke, Pause mit und ohne Feed), danach ein Fakt mit Quelle
- 3–4 kurze aktive Teile (Mythos oder Fakt, Sortieren, Situationen, Reihenfolge, Ampel), mit neuen Beispielen statt einer Wiederholung des Heftes
- eine **Achtsamkeitsübung** mit Atemkreis und Vorlesen
- eine Auswahl fürs **Blatt** (für die Gruppe oder „nur für mich“), am Ende der **Kapitel-Check** 😀 😐 🙁 und das Blatt als Bild
- mit allen Sternen eine Belohnung für die Garderobe; die Lehrer-Ansicht zeigt Ergebnisse und zwei Gesprächsfragen

Dateien: `insel/src/lycee/kurs/kompass.js` (Spielformen), `kompass-daten.js` (Übersicht), `kp00.js` … `kp08.js` (Inhalte je Heft).
Test: `node insel/tests/lycee-kompass.mjs [KP04-1 …]` spielt jedes Kapitel automatisch durch.
