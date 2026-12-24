# Kompass – Skills-Kurs Jahr 1 (Hefte #00–#15)

Jedes Heft hat **vier Kapitel à Doppelstunde**. Ab Fassung 6 (Rückmeldung zu #01 vom 8.12.2026) entstehen je Sprache drei PDFs:

- `Kompass-<nr>-<name>-Heft.pdf` – Schülerheft. Jede Übung, die Material braucht, trägt ein Abzeichen mit dem Code (M1, M2 …).
- `Kompass-<nr>-<name>-Lehrerheft.pdf` – kleines Lehrerheft (≈ 7 Seiten): Übersicht mit Druckliste, je Kapitel eine Seite mit Ablauf, „sag“-Sätzen und dem Wichtigsten, dazu Vorlesetexte.
- `Kompass-<nr>-<name>-Material.pdf` – alles zum Drucken und Ausschneiden, jedes Material auf eigener Seite mit Kopf (Code, Titel, Übung, Heftseite, Menge).
- Französisch und Englisch mit Endung `-FR` / `-EN` (Wörterbücher in `i18n/`, siehe unten).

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

## Übersetzung (i18n)

Nach dem deutschen Bau übersetzt `ausgeben(…, { heft: '<nr>-<name>' })` jede Seite im Browser mit `i18n/<heft>.fr.json` und `i18n/<heft>.en.json` (Schlüssel = deutscher Text, Platzhalter `{n}` und `<n>…</n>` für Kindelemente). Fehlt ein Wörterbuch, wird nur Deutsch gebaut.

```
KOMPASS_SAMMELN=/pfad/schluessel.json node tools/kompass/<heft>.mjs /tmp/aus   # alle Schlüssel sammeln
node tools/kompass/i18n/pruefe.mjs <heft> /pfad/schluessel.json                # Platzhalter, Lücken, alte Einträge
KOMPASS_SPRACHEN=de,fr node tools/kompass/<heft>.mjs                            # nur bestimmte Sprachen
```

Begriffe und Regeln stehen in `i18n/GLOSSAR.md` (u. a. „plutôt animé / plutôt calme“, „question bascule“, Leerzeichen vor `? ! : ;` im Französischen geschützt).

## Lehren aus der Rückmeldung zu #01 (gilt für alle Hefte)

- Spiele müssen auch in **Gruppen ab 3** funktionieren (kein Bingo, das große Gruppen braucht).
- **Jede Karte, die im Heft erwähnt wird, liegt im Material** – mit Code und eigener Seite (Taler, Lose, Ecken-Schilder, Würfelnetz …).
- Übungen bekommen eine **Brücke zum Thema** (Was hat das mit mir zu tun?), keine „Zwischendurch-Spiele“.
- **Echte Dilemmas** ohne offensichtlich „richtige“ Antwort; zwei Werte stehen gegeneinander, dazu eine Wechsel-Frage.
- Keine kitschigen Rituale (Applaus, „Welche Stärken hast du gezeigt?“) – lieber beobachtbares Verhalten ankreuzen.
- Schreibfelder groß genug; Arbeitsblätter, die man gern ausfüllt.
- Nach dem Kurs ist alles fertig: kein 100-Seiten-Lehrerteil, sondern ein kleines Lehrerheft.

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
| #00 Neu hier | Wer ist hier? · Wie wollen wir sein? · Wer hilft mir? · Wir als Klasse | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 6 S., Material 15 S. (M1–M12), DE/FR/EN; klappt zu dritt (stummes Zahlenspiel, Wahr oder erfunden?, Kennen-Experiment, Faltheft „Willkommen bei uns“) |
| #01 Ich | Wer bin ich? · Was brauche ich? · Was kann ich? · Was ist mir wichtig? | Fassung 6 (8.12.2026): Heft 31 S., Lehrerheft 7 S., Material 25 S. (M1–M17), DE/FR/EN. Neu: Gemeinsamkeiten-Blume statt Bingo, Gefühle-Würfel, Eisberg, Turm in zwei Runden mit Spielbericht, Jonglieren mit Lernkurve und Trainingsplan, Taler und Lose zur Auktion, echte Dilemmas mit Wechsel-Frage, Ziel-Ticket. 1.4 „Ruhe oder Lärm?“ (still, jeder für sich) |
| #02 Gefühle | Was fühle ich? · Wo spüre ich es? · Was mache ich damit? · Wie geht es den anderen? | Fassung 6 (8.12.2026): Heft 20 S., Lehrerheft 7 S., Material 13 S. (M1–M9), DE/FR/EN; Tabu gegen die Uhr, fairer Herzschlag-Vergleich, Zitronen-Experiment, Wetter-Runde |
| #03 Druck | Was stresst mich? · Was passiert bei Stress? · Plan statt Panik · Prüfung? Ich bin bereit | Fassung 6 (8.12.2026): Heft 21 S., Lehrerheft 7 S., Material 7 S. (M1–M7), DE/FR/EN; Experimente mit fairer Reihenfolge, Multitasking-Experiment, Wiederholungstest nach einer Woche, Gelb-Plan |
| #04 Gedanken | Was denke ich? · Gedanke, Gefühl, Handlung · Gedanken prüfen · Mein innerer Trainer | Fassung 6 (8.12.2026): Heft 23 S., Lehrerheft 7 S., Material 13 S. (M1–M11), DE/FR/EN; Fallen-Schnapp, Wandsitz-Experiment, Kritiker/Schönredner/Trainer |
| #05 Grenzen | Meine Grenzen spüren · Nein sagen · Gruppendruck · Grenzen der anderen | Fassung 6 (8.12.2026): Heft 19 S., Lehrerheft 6 S., Material 11 S. (M1–M10), DE/FR/EN; Punkte-Experiment statt Asch mit Eingeweihten, Der Verbündete, Nachfrage-Test |
| #06 Ärger | Wut verstehen · Stopp, bevor es knallt · Streit lösen · Wieder gut machen | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 7 S., Material 19 S. (M1–M14), DE/FR/EN; Wut-Eisberg auf #01 aufbauend, Wut-Minute, Ich-Botschaften, Wut-Plan |
| #07 Netz | Ich im Netz · Echt oder fake? · Miteinander im Netz · Sicher unterwegs | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 6 S., Material 8 S. (M1–M7), DE/FR/EN; Pling in drei Runden, halber Screenshot statt Stille Post, Chat-Theater, Netz-Pakt-Ticket |
| #08 Akku | Schlaf · Bewegen und essen · Pausen und Handy · Kraft tanken | Fassung 6 (8.12.2026): Heft 21 S., Lehrerheft 7 S., Material 11 S. (M1–M9), DE/FR/EN; Lineal-Protokoll mit Reaktions-Lineal (100 % drucken), Sortier-Rennen, Pausen-Experiment, Werkzeug-Raten |
| #09 Freundschaft | Was ist ein guter Freund? · Freunde finden · Wenn es kriselt · Freundschaft oder Druck? | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 7 S., Material 15 S. (M1–M12), DE/FR/EN; Gesprächs-Karussell, Gesprächs-Zettel, Freundschafts-Tisch, Grauzonen mit Wechsel-Fragen |
| #10 Mobbing | Was ist Mobbing? · Wenn es mich trifft · Hinschauen und handeln · Mobbing im Netz | Fassung 6 (8.12.2026): Heft 24 S., Lehrerheft 7 S., Material 14 S. (M1–M13), DE/FR/EN; Kim aus Papier (Figuren, Tisch-Theater, Papier-Handy), Knitter- und Trage-Experiment, Mut-Stuhl, Bremsen-Karten (Darley/Latané), Weiterleit-Baum, Dilemma-Ecken mit Wechsel-Fragen, Hilfe-Seite |
| #11 Selbstwert | Was mag ich an mir? · Mut im Alltag · Fehler machen dürfen · Ich und die Bilder im Netz | Fassung 6 (8.12.2026): Heft 23 S., Lehrerheft 6 S., Material 14 S. (M1–M12), DE/FR/EN; Stärken-Würfel, Mut oder Leichtsinn mit Grauzonen, Mut-Leitern und Proben, Kritik sortieren, Wackel-Fragen mit Wechsel-Frage |
| #12 Fokus | Was lenkt mich ab? · Eins nach dem anderen · Dranbleiben · Mein Lernplatz | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 6 S., Material 15 S. (M1–M12), DE/FR/EN; Ball-Experiment (Video oder live ab ca. 8), Ablenker-Wand, Berg-Sets auf Zeit, Wenn-dann-Memory, Bewegungs-Würfel, Hilfe-Ampel mit Klemm-Karten |
| #13 Respekt | Alle anders · Vorurteile erkennen · Mich hineinversetzen · Respektvoll reden | Fassung 6 (8.12.2026): Heft 24 S., Lehrerheft 5 S., Material 15 S. (M1–M14), DE/FR/EN; Gemeinsamkeiten-Rennen, Schubladen-Raten statt Tajfel-Versuch, Zwei-Fragen-Probe, Zwickmühlen-Ecken, Hilfe-Leiste |
| #14 Risiko | Mutprobe oder Risiko? · Rauchen, Vapen, Alkohol · Gaming und Glücksspiel · Nein sagen und dazugehören | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 5 S., Material 16 S. (M1–M16), DE/FR/EN; ausbalanciertes Wurf-Experiment, Becher-Experiment, Schätz-Runde mit HBSC 2021/22, Lootbox-Spiel, Papier-Handy (112), Hilfe-Seite |
| #15 Zukunft | Was kann ich gut? · Ziele erreichen · Berufe entdecken · Mich vorstellen | Fassung 6 (8.12.2026): Heft 22 S., Lehrerheft 5 S., Material 16 S. (M1–M13), DE/FR/EN; Stärken-Parcours, Ziel-Treppe mit Wenn-dann, Berufe-Würfel, Praktikums-Szenen, Telefon Rücken an Rücken, Zukunfts-Pass |

**Fassung 7 (24.12.2026), alle 16 Hefte:**

- **iPad-Phase:** Jeder Kapitel-Check nennt das passende Kapitel im Spiel („Jetzt am iPad“); das Lehrerheft erklärt den Ablauf (Kasten `IPAD_BOX` in `zwickmuehlen.mjs`).
- **Keine Rituale mehr am Kapitelende** (24.12.2026): Atem- und Mitsprech-Übungen, die nichts mit dem Thema zu tun hatten, sind durch kurze Übungen mit Vorhersage oder Zwickmühle ersetzt: #00 2.4 Motto-Test, #09 1.4 Zwickmühle unter Freunden, 2.4 Erst ruhig, dann Hallo, 3.4 Der Entwurf, #11 4.4 Mein Körper kann (sammeln statt vorlesen), #13 3.4 Zeichnen nach Gehör, #15 2.4 Absage. Und jetzt?
- **Zwickmühlen-Ecken** (`zwickmuehlen.mjs`): Zusatzseite im Heft, Seite im Lehrerheft und vier Schilder A–D als Material für #00, #02, #03, #04, #05, #08, #12. Die übrigen Hefte hatten schon Zwickmühlen mit Wechsel-Fragen.
- **Offene Fälle und kurze Transfer-Aufgaben** auf vorher halb leeren Seiten (`fall`, `matrix`, `satzzeile` in `basis.mjs`), in #00–#05, #07, #08.
- **#04:** Pendel-Experiment statt Zitrone (die Zitrone gibt es schon in #02). **#06:** ganz neu überarbeitet, fünf Wege im Streit statt Tiere.
- **Gemeinsame Texte** (iPad-Zeile, Zwickmühlen) stehen in `i18n/_gemeinsam.fr/en.json`; `pruefe.mjs` kennt diese Datei nicht.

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
