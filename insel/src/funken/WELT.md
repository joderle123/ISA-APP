# Funkenreich – Gesamtentwurf der großen Welt (Bauplan)

Stand 5.12.2026. Auftrag: „eine riesige Welt, super komplex, viel zu entdecken, Spaß auch im Late Game, Bosse immer schwieriger“.
Der Prototyp (KONZEPT.md) ist die erste Region. Dieses Dokument legt fest, wohin das Spiel wächst. Zahlen sind Startwerte.
Grundsätze: Klassische Mechaniken großer Online-Rollenspiele sind erlaubt (Grundwerte, Karten je Monster, Klassenstufen, Bosse,
Verfeinern). Namen, Figuren, Orte, Gegenstände und Aussehen sind EIGENE. Kein Blut, keine Schusswaffen. Wichtiges gibt es nur
über Lernen (Themen + Fach-Module), der Rest über Spielen.

## 1. Rahmen und Zahlen

- **Level 1–60** (Grundlevel). Danach **Ruhmlevel** (unbegrenzt, je Ruhmlevel +1 Punkt für kleine Dauer-Boni), damit es nie endet.
- Spielzeit: etwa 20 Minuten täglich → Level 15 nach 2 Wochen, Level 30 nach 6–8 Wochen, Level 60 nach einem Schuljahr.
  Bis Level 10 schnell (Erfolgserlebnis), danach jede Region ein klarer Sprung.
- **EP-Kurve:** `epBis(l) = round(30 · l^1.7)` bis 20, danach `round(30 · l^1.95)`. Monster-EP nach Level, Abzug, wenn Monster weit
  unter dem eigenen Level sind (schon im Prototyp).
- **Schwierigkeit:** Monster schlagen spürbar zurück. Bosse haben Muster, die man lernen muss. Jede neue Region verlangt bessere
  Ausrüstung, Karten und Werte-Verteilung. Kein Pay-to-Win (es gibt kein echtes Geld).

## 2. Klassenbaum (3 Stufen)

| Stufe | ab | Voraussetzung (Lernen) |
|---|---|---|
| Neuling | Start | – |
| 1. Klasse | Level 3 (Prototyp) / Level 8 (große Welt) | Thema „Gefühle erkennen“ + 1 Modul + praktische Prüfung beim Meister |
| 2. Klasse | Level 25 | je Zweig 3 Themen + 3 Module + Prüfungs-Dungeon der Klasse |
| 3. Klasse (Meister) | Level 45 | je Zweig 3 weitere Themen + 3 Module + Meisterprüfung (Boss allein) |

Klassen (eigene Namen):

| 1. Klasse | Rolle | 2. Klasse A | 2. Klasse B | 3. Klasse A | 3. Klasse B |
|---|---|---|---|---|---|
| Krieger / Kriegerin | Nahkampf, viel Leben | Schildwächter (schützen, Aggro) | Klingentänzer (Wirbel, Kombos) | Bollwerk | Sturmklinge |
| Jäger / Jägerin | Fernkampf | Fährtenleser (Fallen, Tiergefährte) | Scharfschütze (Krit, Reichweite) | Wildhüter | Falkenauge |
| Magier / Magierin | Zauber, Flächen | Elementarist (Feuer/Eis/Blitz) | Sternseher (Zeit, Schwerkraft) | Urmagier | Sternenwandler |
| **Heiler / Heilerin** (neu) | heilen, stärken, Licht | Lichtpriester (Heilung, Segen) | Faustmönch (Nahkampf + Heilung) | Sonnenhüter | Stiller Meister |
| **Schatten** (neu) | flink, Dolche, Gift | Klingenschatten (Hinterhalt, Krit) | Gaukler (Täuschung, Glück) | Nachtfalke | Spieler des Glücks |

- Lern-Voraussetzungen passen inhaltlich: Schildwächter → Grenzen, Empathie, Zivilcourage; Klingentänzer → Wut, Gedanken, Akku;
  Fährtenleser → Empathie, Vielfalt, Freundschaft; Scharfschütze → Stress, Gedanken, Mut; Elementarist → Wut, Stress, Gedanken;
  Sternseher → Zukunft, Ich, Selbstwert; Lichtpriester → Empathie, Reden, Freundschaft; Faustmönch → Wut, Akku, Grenzen;
  Klingenschatten → Gruppendruck, Netz, Mut; Gaukler → Ich, Reden, Vielfalt.
- **Fertigkeiten-Punkte:** 1 Punkt je Level ab der 1. Klasse. Jede Klasse hat 6–8 Fertigkeiten mit Stufe 1–5 (aktive und dauerhafte),
  manche setzen andere voraus (kleiner Baum je Klasse). Umverteilen beim Meister gegen Gold (teurer mit jedem Mal).
- Grafik: LPC-Ebenen (Rüstungen, Waffen, Farben) + Effekte (`lpc/LIESMICH.md` §8). Heiler: Robe hell, Stab/Streitkolben, Licht- und
  Heileffekte. Schatten: Leder dunkel, Dolche (LPC hat `dagger`), Rauch- und Gifteffekte.

## 3. Welt: Regionen, Karten, Städte

Die Welt besteht aus **Karten** (je 60–90 × 45–60 Kacheln), verbunden über Ränder, Tore und Treppen. Felder werden aus einem
**Biom** + festem Startwert erzeugt (immer gleich), mit **handgesetzten Wahrzeichen** (Ruinen, Brücken, Lager, Schreine).
Dungeons werden bei jedem Betreten neu erzeugt (Räume + Gänge, Themenräume, Fallen, Truhen, Rätsel-Schalter).

| # | Region | Level | Karten | Stadt / Akademie | Dungeons (Etagen) | Thema der Landschaft |
|---|---|---|---|---|---|---|
| 1 | **Funkenhain** | 1–12 | Nebelwiese Nord, Nebelwiese Süd, Bachufer, Mühlhügel | Akademie Funkenhain (Grundakademie) | Koboldhöhle (2), Spiegelgang* (2) | Wiesen, Bach, Mühle |
| 2 | **Flüsterwald** | 8–22 | Waldrand, Tiefer Wald, Pilzlichtung, Spinnenhang | Waldlager Moosheim (Händler, Heiler-Kapelle) | Spinnengrotte (3), Alte Gruft (3), Labyrinth der Gedanken* (3) | Wald, Nebel, Pilze |
| 3 | **Salzküste** | 18–32 | Dünen, Klippenweg, Muschelstrand, Gezeitenriff | Hafenstadt Salzbrück (Bogen-Akademie) | Schmugglerhöhle (2), Versunkener Tempel (4), Sturmkammer* (3) | Küste, Leuchtturm, Wracks |
| 4 | **Glutsand** | 28–40 | Rote Dünen, Oase, Skorpiontal, Säulenfeld | Oasenstadt Sonnwacht (Magier-Akademie) | Pyramide des Schweigens (4), Netz-Katakomben* (3) | Wüste, Ruinen, Oasen |
| 5 | **Frostkamm** | 36–48 | Kiefernpass, Gletscher, Wolkensteig, Yakweiden | Bergfeste Eisenwacht (Krieger-Akademie) | Eishöhle (3), Riesenfeste (4), Nebelbrücke* (3) | Berge, Schnee, Brücken |
| 6 | **Aschenmark** | 44–55 | Ascheebene, Lavafelder, Obsidianklippen | Lager der Glutwächter | Glutschlund (4), Schmiede der Riesen (3) | Vulkan, Lava, Schmieden |
| 7 | **Schattenlande** | 52–60 | Grauweide, Zerrwald, Stiller See | Lichtturm (letzte Zuflucht) | Schattenzitadelle (5), Turm der Prüfungen (∞), Himmelsinsel (Raid allein, 3) | Dämmerung, umgekehrte Farben |

`*` = **Lern-Dungeon**: nur mit dem passenden Thema betretbar, Aussehen und Monster als Bild für das Thema (siehe §5).

- **Weltkarte** (Knopf „Karte“): alle entdeckten Karten, Städte, Dungeons, eigene Position, Pfeile zu Aufgaben. Unentdecktes grau.
- **Reisen:** Teleport zwischen besuchten Städten (Kosten Gold, später Rune). Innerhalb der Region laufen.
- **Entdecken:** Jede Karte hat 2–4 **Geheimnisse** (versteckte Truhe, Schatzkarte, seltener Händler, Aussichtspunkt mit Rätsel,
  Lore-Stein). Sammelziel „Entdecker“ mit Titel und Belohnung je Region.
- **Tageszeit und Wetter** je Karte (Regen, Nebel, Schnee, Sandsturm): verändern Sicht, Monster und manche Fundstücke.

## 4. Monster und Bosse

- **~120 Monster** verteilt auf die Regionen (eigene Namen; Grafik: LPC-Monster + DCSS-Kacheln, z. B. Küste: Krabben, Meervolk,
  Sirenen, Haie, Schildkröten, Kraken; Wüste: Skorpione, Mumien, Sphinx, Salamander, Echsen, Nagas; Berge: Yaks, Eisbären, Eiswesen,
  Frostriesen, Trolle, Greife; Asche: Feuerwesen, Lavaschlangen; Schatten: Dämonen, Zerrbilder, Engel als Gegenspieler-Wächter).
- Jede Art hat **Verhalten** (nah, fern, Flitzer, Stürmer, Heiler, Beschwörer, Schildträger, Explodierer, Unsichtbar-Pirscher),
  **Gruppe** (für Karten und Schaden), **Element** (Feuer, Wasser, Erde, Wind, Licht, Schatten, Neutral) mit Stärken/Schwächen.
- **Elite** (5 %), **Champion** (seltener, mit 2 Eigenschaften wie „schnell“, „zäh“, „ruft Hilfe“, „spiegelt“), **Rar-Monster**
  (wandert, glänzt, sehr seltene Beute).
- **Dungeon-Bosse** (~16): jeder mit 2–3 **Phasen**, **angekündigten Angriffen** (roter Kreis/Linie am Boden, dann Einschlag),
  **Helfern**, **Schild-Phasen** (erst X zerstören), **Wut-Timer**. Beispiele:
  - Oger Grumm (Höhle): Stampfer-Kreis, ruft Kobolde, ab 50 % wirft er Felsen.
  - Spinnenkönigin (Grotte): Netzfelder verlangsamen, Eier schlüpfen, wenn man sie nicht zerstört.
  - Lich Morvan (Gruft): Frostlinien, beschwört Skelette, Phylakterium-Schild (3 Kristalle zerstören).
  - Gezeitenwurm (Tempel): Flut füllt den Raum, nur Inseln sind sicher, taucht unter und auf.
  - Pharao Sahu (Pyramide): Sandsturm verdeckt Sicht, Fluch-Marken, Sarkophage öffnen sich.
  - Frostkönigin (Eishöhle): Eisboden rutscht, Eisspiegel werfen Strahlen zurück.
  - Riesenhauptmann (Riesenfeste): Schildwand, Stürmen, Schmiede-Hammer.
  - Glutdrache Ashkar (Glutschlund): Flug-Phase, Feuerregen, Lavaflut.
  - Schattenfürst (Zitadelle, Endboss): spiegelt die Klasse des Spielers, nutzt seine Fähigkeiten, letzte Phase mit Kompass-Druck
    (zieht die Stimmung herunter – wer den Kompass im Griff hat, gewinnt).
  - Lern-Dungeon-Bosse: Flüsterschatten (Spiegelgang/Mobbing), Grübler (Labyrinth/Gedanken), Sturmherz (Sturmkammer/Wut),
    Datenschlinger (Netz-Katakomben/Netz), Nebelwächter (Nebelbrücke/Mut). Ihre Mechanik ist ein Bild für das Thema
    (z. B. Flüsterschatten wird stärker, wenn man allein in der Ecke steht; Grübler legt falsche Wege, die man an Zeichen erkennt).
- **Weltbosse** (8, einer je Region + 1): erscheinen auf einer festen Karte alle 45–90 Minuten Spielzeit mit Ankündigung („Der
  Sturmgreif kreist über dem Klippenweg“). Große Beute, hohe Kartenchance, Titel.

## 5. Lern-Schranken (das Herz des Konzepts)

| Freischaltung | braucht |
|---|---|
| 1. Klasse | Gefühle erkennen + 1 Modul + Prüfung |
| Stadt-Akademien (Bogen in Salzbrück, Magie in Sonnwacht, Krieg in Eisenwacht, Heil-Kapelle in Moosheim) | je 1 Thema + 1 Modul |
| 2. Klasse | 3 Themen + 3 Module + Klassen-Dungeon |
| 3. Klasse | 3 weitere Themen + 3 Module + Meisterprüfung |
| Lern-Dungeons | jeweils das Thema: Spiegelgang ← Mobbing; Labyrinth der Gedanken ← Gedanken; Sturmkammer ← Wut; Netz-Katakomben ← Netz; Nebelbrücke ← Mut |
| Meisterstücke (beste Ausrüstung) | Level + Thema + Module (Beispiel: Jäger-Wams des Fährtenlesers +20 Geschick ← Empathie + Mathe 4) |
| Verfeinern über +10 | „Gelehrten-Siegel“ aus Lektionen (Lernen verlängert das Late Game) |
| Reise-Runen | Fach-Module (jede Region 1 Modul) |
| Turm der Prüfungen ab Etage 50 | Thema Zukunft |

- Lernen gibt außerdem **Funkensteine**, EP, Gold-Bonus, kosmetische Titel. Jede Lektion zählt einmal voll; Wiederholen gibt wenig.
- Die Themen-Reihenfolge folgt dem Lernpfad (`THEMEN` in daten.js). Das Lernbuch in der Akademie zeigt, was was freischaltet.
- Die echten Kurse (Kompass, Prüfungs-Training aus dem Schulspiel) werden über ein **gemeinsames Lernkonto** angeschlossen.

## 6. Ausrüstung und Wirtschaft

- **Plätze:** Waffe, Nebenhand (Schild/Buch/Köcher/Dolch), Rüstung, Kopf, Umhang, Schuhe, 2 Schmuck (Ring, Amulett).
- **Seltenheit:** gewöhnlich, selten, episch, legendär, **mythisch** (nur Weltbosse/Turm). Zufalls-Eigenschaften je nach Klasse.
- **Sets** (2/3/4 Teile): je Region 1–2 Sets mit Bonus, z. B. „Wächter von Eisenwacht“ (4: Schild blockt 15 %).
- **Verfeinern** +1…+10 mit Funkensteinen (keine Zerstörung), +11…+15 mit Gelehrten-Siegeln.
- **Karten:** eine je Monster (~1 %, Elite 5 %, Boss 20 %, Weltboss 35 %), in Kartenplätze. **Kartenbuch** mit Sammelboni
  (alle Karten einer Region → Dauerbonus).
- **Handwerk** beim Schmied/Schneider/Alchemisten: Materialien von Monstern (Erz, Seide, Schuppen, Essenzen) + Rezept.
  Rezepte gibt es für Lernen (Module) oder als seltene Beute. Tränke, Essen (Kompass!), Waffen, Schmuck.
- **Gold-Senken:** Verfeinern, Reisen, Umverteilen, Hausrat, Kosmetik. Kein Handel zwischen Spielern (kein Server).

## 7. Begleiter

- Seltene Monster lassen sich mit einem passenden **Leckerbissen** zähmen (Quest beim Fährtenleser in Moosheim).
- Begleiter laufen mit, sammeln Gold, helfen leicht im Kampf, haben **Laune** (Kompass im Kleinen): füttern, rasten, loben.
  Gute Laune = Bonus; vernachlässigt = läuft weg (kommt am Lagerfeuer zurück). Empathie spielerisch.

## 8. Aufgaben und Geschichte

- **Hauptgeschichte** (7 Akte, je Region einer): Die Funken der Welt verblassen, Schatten breiten sich aus. Die Akademien
  bilden Funkenträger aus. Am Ende der Schattenfürst. Kurze Szenen mit Bildern statt langer Dialoge.
- **Nebenaufgaben:** 10–20 je Stadt (holen, jagen, finden, begleiten, Rätsel, Kette über mehrere Schritte).
- **Tagesaufträge** (3 am Tag, Akademie-Brett): kurz, gute Belohnung, Serie mit Bonus.
- **Steckbriefe:** gesuchte Elite-Monster mit Kopfgeld.
- **Bestiarium:** Monster zählen (10/100/1000) → Wissen-Boni (+Schaden gegen diese Art).
- **Titel** (unter dem Namen): durch Erfolge, Lernen, Bosse, Entdecken.

## 9. Late Game

- **Turm der Prüfungen:** unendlich viele Etagen; je Etage stärker (+6 % Leben/Schaden), alle 10 Etagen ein Boss mit Zufalls-
  Eigenschaften, alle 25 eine Ruhmes-Truhe. Wöchentliche Bestenliste auf dem Gerät und als Klassen-Code (Lehrkraft gibt Code aus).
- **Heldenmodus** für jeden Dungeon ab Level 50: Bosse mit neuen Mechaniken und mythischer Beute.
- **Prüfung der Woche:** ein Dungeon mit Regel-Zusatz (z. B. „keine Tränke“, „Monster spiegeln“, „nur Kompass im Fokus heilt“).
- **Bossjagd:** alle Bosse hintereinander gegen die Zeit.
- **Ruhmlevel** nach 60, **Sammeln** (Kartenbuch, Bestiarium, Entdecker, Sets), **Mythische Verfeinerung** über Gelehrten-Siegel.

## 10. Technik (für die Umsetzung)

- Daten in `src/funken/inhalt/` (Regionen, Karten, Monster, Bosse, Klassen, Fertigkeiten, Gegenstände, Aufgaben) – nur Daten.
- Karten: Biom-Erzeuger (LPC-Gelände mit weichen Rändern, Stücke aus `lpc/teile.js`), fester Startwert je Karte, Wahrzeichen
  als kleine Vorlagen. Vorrendern in Stücken; nur die aktuelle Karte im Speicher.
- Spielstand bleibt `funken.stand.v1`; neue Felder nur ergänzen. Alte Stände werden beim Laden ergänzt (Region 1 bleibt gültig).
- Handy und iPad gleichwertig (siehe Mobil-Anforderungen im Prototyp).

## 11. Etappen

| Etappe | Inhalt |
|---|---|
| A | Motor für die große Welt: Kartengraph, Biom-Erzeuger mit LPC, Weltkarte, Level bis 60, Ausrüstungsplätze, Fertigkeitenbaum mit Punkten, Boss-Mechanik-Baukasten (Ankündigungen, Phasen, Schilde, Helfer) |
| B | Region 1 und 2 vollständig (Karten, Geheimnisse, Moosheim, Spinnengrotte, Labyrinth der Gedanken, Bosse, Nebenaufgaben, Tagesaufträge) |
| C | Heiler und Schatten; 2. Klassen aller fünf mit Fertigkeiten und Effekten; Klassen-Dungeons |
| D | Region 3 und 4 (Salzbrück, Sonnwacht, Tempel, Pyramide, Sturmkammer, Netz-Katakomben), Weltbosse, Sets, Handwerk, Begleiter |
| E | Region 5–7, 3. Klassen, Turm der Prüfungen, Heldenmodus, Prüfung der Woche, Ruhmlevel |
| F | Gemeinsames Lernkonto: echte Kurse aus dem Schulspiel anschließen, Lehrer-Ansicht |
