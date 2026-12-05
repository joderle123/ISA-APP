# Funkenreich – Rollenspiel-Prototyp (Arbeitstitel)

Auftrag vom 5.12.2026. Ein eigenes 2D-Rollenspiel neben dem Schulspiel „Annexe Junglinster“ (`src/lycee`, bleibt unverändert).
Ziel des Prototyps: Jugendliche (12–16, viele lesen schwer) sollen es **freiwillig** spielen wollen. Erst wenn das trägt,
kommen die Lernkurse dazu (Aufwerte-Steine fürs Lernen). Der Prototyp wird eine Woche mit einer Klasse getestet.

## Was der Auftraggeber ausdrücklich will

- Mehrere **Klassen** (Krieger, Jäger, Magier).
- **Waffen aufwerten** (+1 … +10).
- Es steht **klar da, wie viel Schaden** man macht (Zahlen über den Monstern, Wertefenster).
- **Erfahrungspunkte und Level**; mit dem Level steigt der Schaden; die Monster werden schwerer.
- **Verschiedene Dungeons**, viele **verschiedene Monster, die nicht billig aussehen**.
- Sammeln wie in großen Online-Rollenspielen: Beute mit Seltenheit, seltene Karten, Steine.
- Kein Schießspiel mit Schusswaffen. Schwert, Bogen, Zauberstab gegen Monster sind in Ordnung. Kein Blut.
- Keine Nachbildung eines bestimmten bestehenden Spiels (Name, Figuren, Look). Genre-übliche Mechaniken sind frei.

## Das Besondere: der innere Kompass

Jede Figur hat Gefühle, die sich **durch die Spielweise** verändern und – wie im echten Leben – die Leistung verändern.
Zwei Werte, je −1 … +1: **Energie** (ruhig ↔ aufgeladen) und **Stimmung** (schlecht ↔ gut). Daraus vier Zustände,
jeder mit Nutzen und Preis (Werte bei voller Stärke; die Stärke wächst weich mit dem Abstand von der Mitte):

| Zustand | Lage | Entsteht durch | Vorteil | Preis |
|---|---|---|---|---|
| **Wut** (rot) | Energie +, Stimmung − | Treffer einstecken, bedrängt sein, wenig Leben | Schaden +30 %, Angriffstempo +10 % | Abwehr −25 %, Konzentration −30 % |
| **Schwung** (gelb) | Energie +, Stimmung + | Trefferserien, Siege, Beute, Level-Aufstieg | Lauftempo +15 %, Angriffstempo +15 %, Krit +10 Punkte, EP +10 % | ganz außen „Übermut“: Abwehr −15 % |
| **Fokus** (grün) | Energie −, Stimmung + | ausweichen, kontrolliert spielen, Rast am Feuer | Krit-Schaden +40 %, Fähigkeiten laden 30 % schneller, Krit +5 Punkte, etwas Heilung | kein Schadensbonus |
| **Tief** (blau) | Energie −, Stimmung − | Niederlage, misslungenes Aufwerten, Müdigkeit | Abwehr +15 %, Rast wirkt doppelt | Lauftempo −15 %, Schaden −15 % |

Mitte (beide Werte nah an 0): **ausgeglichen**, keine Wirkung. „Konzentration“ heißt: Krit-Chance und Ladezeit der Fähigkeiten.

- **Ausraster:** Bleibt die Wut ~1,5 s am Anschlag, gibt es 6 s lang +80 % Schaden und −40 % Abwehr, danach fällt die Figur ins Tief.
- **Müdigkeit:** Wer etwa 8 Minuten ohne Rast kämpft, driftet langsam ins Tief. Rast am Lagerfeuer löscht sie.
- **Klassen:** Krieger hat in der Wut mehr Schaden und weniger Abwehr-Verlust. Jäger profitiert mehr vom Schwung.
  Magier profitiert mehr vom Fokus, und Wut stört seine Konzentration stärker.
- **Regulieren nur mit normalen Spielmitteln:** Lagerfeuer (Rast), Essen (Apfel, Brot, Honig, Pizza), Fähigkeiten
  („Kampfschrei“ lädt auf, „Ruhige Hand“ / „Sammeln“ beruhigen), Ausweichen. **Keine Atemübung, keine Erklärtexte im Kampf.**
- **Ausrüstung und Karten** tragen Wesenszüge, die den Kompass verändern (Heißsporn, Dickes Fell, Ruhepol, Frohnatur,
  Eisern, Ausdauer – siehe `daten.js`). So entstehen Spielstile („Wut-Stil“, „Fokus-Stil“).
- **Immer sichtbar:** kleiner runder Kompass mit Punkt neben der Lebensleiste, Name des Zustands und Wirkung in Zahlen
  („Wut · Schaden +22 % · Abwehr −18 %“), farbiger Schein unter der Figur, im Wertefenster „Schaden 14–19 (+22 % Wut)“.
- Monster sind **normale Rollenspiel-Monster**. Keine Monster mit Gefühls-Sonderregeln (vom Auftraggeber abgelehnt).

Ereignisse (Richtwerte, e = Energie, s = Stimmung): Treffer kassiert mit Anteil f am Maximal-Leben: e +0,10+0,5f, s −0,06−0,5f ·
Gegner besiegt: s +0,07, e +0,04 (Elite/Boss mehr) · kritischer Treffer: s +0,03, e +0,02 · Serie (Siege in <4 s): s +0,03 je Glied ·
seltene Beute: s +0,12 · Level-Aufstieg: s +0,4, e +0,2 · einem Angriff ausgewichen: s +0,05, e −0,06 · Tod: s = −0,7, e = −0,5 ·
Aufwerten gelungen s +0,3, misslungen s −0,35 · wenig Leben (<30 %): e +0,25 pro s · vier oder mehr Gegner nah: e +0,1 pro s ·
Rast: e → −0,4, s → +0,5 (zügig) · sonst driften beide langsam (~25 s) zur Mitte.

## Akademie (Änderung vom 5.12.2026, ersetzt Klassenwahl am Start und die Stadt)

- Der sichere Ort ist die **Akademie Funkenhain** (Grundakademie): ummauerter Hof mit Hauptgebäude, Schmiede (aufwerten,
  Karten einsetzen), Laden mit Kantine (Tränke, Essen, verkaufen), Lagerfeuer, Tor zur Nebelwiese und **drei Übungsplätze**
  mit je einer Meisterin / einem Meister und Übungspuppen: Schwertmeisterin (Klingen), Bogenmeister (Bogen),
  Zaubermeisterin (Zauber). Die **Rektorin** am Hauptgebäude ist der Platzhalter für den Unterricht
  („Hier gibt es später Unterricht. Für bestandene Prüfungen bekommst du Funkensteine.“).
- Alle beginnen als **Neuling** ohne Klasse. Der Startbildschirm fragt nur Körper und Haare (und Weiterspielen / neu).
  Neuling: Nahkampf mit Übungsschwert, etwas schwächer als der Krieger, Angriff, Ausweichen, Trank, keine Fähigkeiten,
  keine Klassen-Wirkung im Kompass. Beute kann für alle drei Klassen fallen; anlegen geht erst mit der passenden Klasse.
- **Übungspuppen:** ohne Gefahr schlagen, Schadenszahlen sehen. Wer auf einem Übungsplatz steht, bekommt die Waffe des
  Platzes geliehen (Bogen, Zauberstab, Schwert) und kann sie ausprobieren.
- **Aufnahmeprüfung** ab Level 3: jede Meisterin / jeder Meister bietet eine Prüfung an, man wählt eine. Gleicher Aufbau:
  auf der Nebelwiese N bestimmte Monster besiegen und ein benanntes Elite-Monster, dann zurück zur Meisterin.
  Klingen: 6 Schleime oder Schlangen + „Zischelzahn“. Bogen: 6 Fledermäuse oder Bienen + „Nachtflügel“.
  Zauber: 6 Wanderpilze oder Frösche + „Moderhut“. Anzeige im Bild: „Prüfung: 4/6 …“. Vor Level 3: „Komm wieder, wenn du Level 3 bist.“
- Abschluss: Lichtsäule, großer Schriftzug („Du bist jetzt Jägerin“), Klasse, Waffe und Rüstung der Stufe 1, Aussehen der Klasse,
  Fähigkeiten nach Level. Ab dann gilt die Klassen-Wirkung im Kompass.
- Eigene Namen und eigener Look; nichts aus einer bestimmten Spielreihe (keine „Häuser“, keine geliehenen Begriffe).
- Später (nicht im Prototyp): weitere Akademien für Aufbau-Klassen, echter Unterricht, Mitschüler als Begleiter.

## Spielablauf

**Akademie Funkenhain** (sicher, siehe „Akademie“): Schmied (aufwerten, Karten einsetzen), Laden (Tränke, Essen, verkaufen),
Rektorin (Platzhalter für den Unterricht), drei Übungsplätze, Lagerfeuer, Tor nach draußen.
→ **Nebelwiese** (Level 1–4) → **Koboldhöhle** (Dungeon, 2 Etagen, Boss Oger Grumm) → **Flüsterwald** (5–9) →
**Alte Gruft** (Dungeon, 3 Etagen, Boss Lich Morvan) und **Glutschlund** (Dungeon, 3 Etagen, Boss Glutdrache Ashkar).
Felder haben feste Karten (gleicher Zufalls-Startwert), Monster kommen nach; Dungeons werden bei jedem Betreten neu erzeugt.
In jedem Gebiet gibt es mindestens ein Lagerfeuer. Tod: zurück ans Lagerfeuer der Akademie, nichts geht verloren, Kompass im Tief.

Kernschleife: Monster besiegen → Funken (EP), Gold, Beute → stärker werden → Waffe aufwerten → tiefer hinein → Boss.

## Regeln und Zahlen (Startwerte, dürfen beim Abstimmen angepasst werden)

- Schaden je Treffer = Waffe (Zufall zwischen min und max, `grundSchaden(stufe)`) × Seltenheit × (1 + 0,1 × Plus) ×
  (1 + 0,07 × (Level − 1)) × Klassen-Faktor × Kompass × Karten. Krit: Grundchance 8 %, Schaden ×1,6.
- Leben = Klassen-Grundwert + Zuwachs je Level + Rüstung. Rüstung senkt Schaden um r / (r + 50).
- Monster: Leben `monsterLeben(l) × lf`, Schaden `monsterSchaden(l) × sf`, EP `monsterEp(l)`; Elite (5 % der Monster, größer,
  mit Namen-Zusatz): Leben ×2,5, Schaden ×1,3, EP ×3, sichere Beute. Monster weit unter dem eigenen Level geben wenig EP.
- Level-Aufstieg: `epBis(level)`, volle Heilung, Lichtsäule, großer Schriftzug. Fähigkeiten werden mit Level 2 und 4 frei.
- Beute: Gold immer; Gegenstand ~14 % (meist für die eigene Klasse), Seltenheit nach Gewicht (`SELTENHEIT`), Stufe passend zum
  Monster-Level; Heiltrank ~6 %, Essen ~5 %, Funkenstein ~4 % (Elite 35 %, Boss 2–3 sicher), Karte ~2,5 % (Elite 12 %, Boss 40 %).
- Aufwerten beim Schmied: kostet Funkensteine und Gold (`aufwertSteine`, `aufwertGold`), Chance nach `AUFWERT_CHANCE`.
  Misslingt es, sind nur Steine und Gold weg (keine Zerstörung, kein Rückschritt). Ab +7 leuchtet die Waffe.
- Karten stecken in der Waffe; Plätze je Seltenheit 0/1/2/3. Einsetzen beim Schmied.
- Seltene, epische und legendäre Ausrüstung trägt einen zufälligen Wesenszug.

## Bedienung

- iPad: links virtueller Stick (erscheint dort, wo der Finger aufsetzt), rechts Knöpfe: **Angriff** (groß, halten = Dauerangriff,
  zielt selbst auf den nächsten Gegner in Blickrichtung), **Fähigkeit 1**, **Fähigkeit 2**, **Ausweichen**, **Trank**.
  In der Nähe von Leuten, Feuer, Truhen erscheint unten ein Knopf („Reden“, „Rasten“, „Öffnen“). Tore und Treppen: hineinlaufen.
- Tastatur: WASD/Pfeile, Leertaste oder J Angriff, K und L Fähigkeiten, Umschalt Ausweichen, Q Trank, E benutzen, I Inventar,
  B Buch, Esc schließen. Maus: Klick in die Welt = Angriff in diese Richtung.

## Technik

- `src/funken/*.js` (ES-Module), gebaut mit `node build-funken.mjs` zu **einer** Datei `dist/funken.html` (Atlas als data-URL).
  Ziel `es2019` / Safari 14.1: kein Lookbehind in RegExp, kein `color-mix`, keine Emoji ab Version 14, kein `structuredClone`,
  kein `Array.prototype.at`.
- 2D-Canvas, Kacheln 32 px aus `atlas.png` (`atlas.json`: Name → Zellnummer, 32 Spalten), gezeichnet mit ganzzahligem oder
  halbzahligem Zoom und `imageSmoothingEnabled = false`. Bedienfelder als HTML über der Leinwand.
- Die Kacheln sind Standbilder. Lebendig wird es durch Bewegung im Code: Wippen beim Laufen, Vorschnellen beim Angriff,
  Aufblitzen und Rückstoß beim Treffer, Schlagbogen, Funken zum Helden beim Sieg, große Schadenszahlen, Kamera-Ruck, Schatten.
- Figur als Anziehpuppe: Umhang, Körper, Schuhe, Beine, Rüstung, Haare, Kopf, Schild, Waffe (Reihenfolge von hinten nach vorn);
  einmal je Ausrüstung in eine kleine Leinwand zeichnen und wiederverwenden.
- Dungeons dunkel mit Lichtkreis um die Figur (Fackeln, Feuer und Tore leuchten ebenfalls).
- Ton: `../engine/audio.js` (`createAudio`, eigene Klänge mit `audio.register`) und `../engine/music.js` (`createMusic`,
  `setRegion(thema)`), beides rein erzeugt, keine Dateien. Start erst nach der ersten Berührung (`audio.unlock()`).
- Speichern: `localStorage`, Schlüssel `funken.stand.v1` (nicht umbenennen, nur Felder ergänzen).
- Für Tests: `window.FUNKEN` (Stand lesen, `tick(dt, n)`, in ein Gebiet springen, Dinge geben), Adresse `?test` überspringt den Start.
- Grafik: „Dungeon Crawl Stone Soup“-Kacheln, CC0. Neu packen mit `tools/funken/atlas.mjs`.
- Sprache: Deutsch, „du“, kurze einfache Sätze, keine Jugendsprache. Französisch und Englisch folgen später.

## Werte (Eigenschaften, Wunsch vom 5.12.2026)

Sechs Eigenschaften, Grundwert 5, je Level 4 Punkte frei verteilen (Tasche, „empfohlen“ je Klasse). Zahlen in `daten.js` (`ATT_WIRKUNG`):
Kraft (+2,5 % Nahkampf-Schaden je Punkt, +1 Taschenplatz) · Gewandtheit (+1,2 % Angriffstempo, +0,8 % Ausweichen, höchstens 25 %) ·
Ausdauer (+4 Leben, +1 Rüstung) · Geist (+3 % Zauber-Schaden, Fähigkeiten 1,5 % schneller) · Geschick (+1,2 % Trefferchance ab 86 %,
+2,5 % Fernkampf-Schaden) · Glück (+0,4 % Krit, +3 % Beute). Klassenwechsel hebt Grundwerte (Krieger Kraft/Ausdauer, Jäger Geschick/
Gewandtheit, Magier Geist/Glück). Ausrüstung trägt 1–4 Eigenschafts-Boni (nach Seltenheit) und ein Mindest-Level.
Daneben: Treffer können „daneben“ gehen (Monster über dem eigenen Level −3 % je Level).

## Karten

Eine Karte je Monster (`KARTEN` in `daten.js`, 44 Stück, auch Bosse und Spiegelgang). Wirkung: Eigenschaft, Schaden, Krit, Leben,
Rüstung, Schaden gegen eine Gruppe (Tiere, Pflanzen, Schleime, Kobolde/Orks/Riesen, Untote, Feuerwesen, Schatten) oder ein Wesenszug.
Chance: normal 1 %, Elite 5 %, Boss 20 %, Glück erhöht leicht. Fund: Lichtsäule, Banner „Seltene Karte!“, eigener Klang.
Karten stecken in Waffen und Rüstungen (Plätze 0/1/2/3 nach Seltenheit), eingesetzt beim Schmied. Das Buch zeigt alle Karten (Umriss, bis gefunden).

## Lern-Schranken

Lernpfad in `daten.js`: `THEMEN` (19 sozial-emotionale Themen mit Voraussetzungen, z. B. Gefühle erkennen + Grenzen → Mobbing) und
`FAECHER` (Deutsch, Mathe, Français, je Modul 1–9, Modul n braucht n−1). Anforderungen `{ level, themen, module }`:
erste Klasse = Level 3 + praktische Prüfung + „Gefühle erkennen“ + 1 Modul; zweite Stufe (Klingenmeister/in, Meisterjäger/in,
Erzmagier/in, +10 % Schaden, Fähigkeiten folgen) = Level 12 + drei Themen + 3 Module; Meisterstücke beim Schmied (mit Schloss und
fehlender Anforderung); Sonder-Dungeon **Spiegelgang** (Tor im Flüsterwald, Level 7–10, eigene Schatten-Monster, Boss Flüsterschatten)
erst nach dem Thema Mobbing. Lernbuch (Rektorin, Knopf „Lernen“, Taste M): Themen in Spalten nach Voraussetzung, erledigt/offen/gesperrt,
was jedes Thema öffnet. Platzhalter-Lektionen mit echten Fragen: Gefühle erkennen, Grenzen, Mobbing, Mathe Modul 1; die übrigen „folgt“.
Jede bestandene Lektion: 2 Funkensteine, 40 EP. Testhaken `FUNKEN.lernen(id)`.

## Quests

Sechs Nebenaufgaben (`QUESTS`): Pilzsuppe (Koch, holen), Verlorenes Amulett (Händlerin, finden auf der Wiese), Kobold-Plage (Schmied,
jagen in der Höhle), Wolfsrudel (Bogenmeister), Die alte Klinge (Schwertmeisterin, finden im Flüsterwald), Der Oger in der Höhle (Rektorin, Boss).
Annehmen und abgeben im Gespräch; Fortschritt in der Anzeige links oben. Lohn: Gold, EP, Steine, Tränke, Essen, manchmal Ausrüstung.

## Abstimmung (5.12.2026, „nicht zu leicht“)

Monster-Schaden `10 + 2,8 l` (vorher `8 + 2,2 l`), Klassen-Leben um etwa 15 % gesenkt, Magier-Schaden ×1,1 (vorher 1,2),
Oger Grumm Leben ×14 und Schaden ×1,9 (vorher 9 und 1,5). Simulation: Level 3 und Level 5 mit +2 verlieren, Level 6 mit +4 knapp,
Level 7 mit +4 gewinnt. Niederlage kostet 10 % der EP zum nächsten Level (nie ein Level).
Grafik: LPC-Figuren, -Gelände und -Effekte (`lpc/`, Danksagung im Lernbuch unter „Mitwirkende“); Dungeons und viele Monster weiter DCSS.
