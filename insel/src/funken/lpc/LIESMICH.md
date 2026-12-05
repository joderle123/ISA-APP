# LPC-Grafik für Funkenreich – was hier liegt und wie man es einbaut

Ziel: Die Welt und die Figuren sehen deutlich hochwertiger aus als mit den DCSS-Kacheln allein. Probebild der Akademie:
`/tmp/claude-0/-home-user-Klassebuch/d79e90b0-77d7-572c-be0d-08fc6216037b/scratchpad/rpg/werk/probe-szene.png`.
Der Code des Probebilds liegt in `…/scratchpad/rpg/kit/probe.js` und zeigt, wie alles zusammen benutzt wird.

## Inhalt

| Pfad | Was | Lizenz |
|---|---|---|
| `gelaende/gelaende.png` | Gelände-Atlas 1024², 32er-Kacheln: Gras, Erde, Sand, Wasser, Lava, Höhle, Bäume, Büsche, Felsen, Pflanzen | CC-BY-SA 3.0 / GPL 3.0 |
| `gelaende/aussen.png` | Gebäude: Burg-/Akademie-Fassaden, Türme mit Kegeldach, Dächer, Ziegelwände, Türen, Fenster, Fackeln, Fässer, Kisten, Zäune, Brücken | CC-BY-SA 3.0 / GPL 3.0 |
| `gelaende/bauten.png`, `gelaende/dinge.png` | weitere Bauteile, Marktstand, Holz, Säcke, Kirschbaum, Grabsteine, Essen, Möbel | CC-BY-SA 3.0 / GPL 3.0 |
| `figuren/<ebene>/<bewegung>.png` | Figuren-Ebenen (Körper, Köpfe, 9 Frisuren, Kleidung, Rüstungen, Helme, Schild, Schwerter, Bögen, Stäbe) | siehe DANK.md |
| `monster/*.png` | 10 animierte LPC-Monster (4 Richtungen × 3 Rahmen) | CC-BY-SA 3.0 / GPL 3.0 |
| `fx/*.png` + `fx.json` | 26 Effekt-Animationen (Feuer, Eis, Blitz, Energie, Heilung, Explosion, Erdstacheln, Hiebe, Rauch, Funken …) | CC0 oder CC-BY 3.0 |
| `figur.js` | Figuren aus Ebenen bauen (`baueFigur`), Farbe ändern (`faerbe`), zeichnen (`zeichneFigur`) | Code |
| `gelaende.js` | Gelände mit weichen Rändern (Ecken-Methode, LPC-Blöcke 3 × 6) | Code |
| `teile.js` | Katalog: Bodenkacheln, Stücke mit Kollision und Licht, LPC-Monster, Figuren-Rezepte je Klasse und Stufe, Leute der Akademie | Code |
| `DANK.md` | Namen und Lizenzen aller Grafiken – muss ins Spiel („Mitwirkende“) | – |

Werkzeuge: `tools/funken/lpc-holen.mjs` und `lpc-holen2.mjs` (Ebenen neu laden), `tools/funken/fx.mjs` (Effekte neu packen).

## Einbau (Hinweise für den Bau)

1. **Bilder laden**: im Bau (`build-funken.mjs`) alle PNG unter `lpc/` als data-URL in ein Objekt `{ 'figuren/body/bodies/male/walk': url, … }` legen
   (so wie `…/rpg/werk/katalog-bau.mjs` es macht), im Spiel einmal laden. Größe: etwa 6 MB zusätzlich.
2. **Maßstab**: Welt in 32er-Kacheln, Figuren-Rahmen 64 × 64 mit Fußpunkt bei y = 60 (`FUSS`). Kamera mit ganzzahligem Zoom zeichnen.
   DCSS-Monster (32 px) passen in der Pixeldichte dazu; große Monster und Bosse mit `gr` hochskalieren.
3. **Gelände**: Karte als Gitter von Ecken je Geländeart. Grund zuerst mit `BODEN`-Kacheln füllen, dann je Schicht `zeichneSchicht()` in eine
   vorgerenderte Leinwand (in Stücken, z. B. 16 × 16 Kacheln). Für Wege `erde`, für Wiesenflecken `grasBlumen`/`waldboden`, Teiche `teich`,
   in der Höhle `hoehle`/`schotter`, im Vulkan `lava`. Felder in Dungeons: `pflaster`/`kopfstein`.
4. **Stücke** (`STUECKE`): mit `a = [Atlas, Spalte, Zeile, Breite, Höhe]` zeichnen; `fuss` ist der nicht begehbare Teil (Kacheln, relativ),
   `licht` eine Lichtquelle für die Nachtschicht/Dungeon-Dunkelheit. Hohe Stücke (Bäume, Türme) nach y sortiert mit den Figuren zeichnen,
   damit man hinter ihnen vorbeigehen kann.
5. **Akademie-Front**: Dach (`dachOben` + `dachMitte` wiederholt), darunter eine Reihe Fassaden-Module (`fassadeFenster`, `fassadeBunt`,
   `tuerPrunk` in der Mitte), links und rechts ein `turm`. Wandfackeln an den Seiten der Tür. Vorplatz mit `pflaster`, Brunnen, Bänken.
6. **Figuren**: `koerper(g, haut, haar, frisur)` + `ausruestung(klasse, stufe, g)` aus `teile.js` → Ebenen → `baueFigur()`. Für jede
   Ebene mit `p` lädt man `figuren/<p>/<bewegung>`, mit `ton` vorher `faerbe()`. `gross`-Einträge sind Übergrößen-Blätter (128er-Rahmen).
   Die Figur nur neu bauen, wenn sich Ausrüstung oder Aussehen ändern (nicht je Bild). Leute der Akademie: `LEUTE`.
7. **Bewegungen**: `walk` (9 Rahmen, Rahmen 0 = Stehen), `idle` (2), `slash` (6), `backslash`/`halfslash` (6, nur Schwerter mit
   Übergröße), `thrust` (8), `shoot` (13), `spellcast` (7), `hurt` (6, nur eine Reihe). Richtungen: 0 oben, 1 links, 2 unten, 3 rechts.
8. **Angriffe je Klasse** (Vorschlag, damit jede Fähigkeit anders aussieht):
   - Neuling: `slash` (Grundangriff).
   - Krieger: `slash` → `backslash` im Wechsel (Kombo); Wirbelschlag = `halfslash` + Drehung durch alle 4 Richtungen + `hieb`-Effekt rundum;
     Kampfschrei = `spellcast` + `funken`/`glanz`; Stufe 2 Langschwert mit `thrust` (Stich); Stufe 3 Leuchtschwert.
   - Jäger: `shoot` (13 Rahmen; Pfeil bei Rahmen ~9 lösen); Dreifachschuss = 3 Pfeile im Fächer; Ruhige Hand = `idle` + `glanz`;
     später Feuerpfeil (`feuerpfeil`), Eispfeil (`eisspeer`).
   - Magier: `spellcast` (Zauber bei Rahmen ~4 lösen) mit `energie`/`feuerkugel` (8 Richtungen) als Geschoss; Feuerball = `feuerball`
     unterwegs und `explosion` beim Einschlag; Sammeln = `heilung` + Schild; Eis = `eiszapfen` (8 Richtungen) und `eisblock` am Ziel;
     Blitz = `blitzkugel`/`donnerkugel`; Erdstoß = `erdstacheln`.
   - Treffer am Monster: kleines `funken`, beim Sieg `rauch` + Funken zum Helden; Level-Aufstieg `lichtsaeule`; Stufen-Aufwertung
     gelungen `glanz`, misslungen `rauch`.
   Effekte additiv zeichnen (`globalCompositeOperation = 'lighter'`) für Feuer, Blitz, Licht, Magie; normal für Rauch und Erde.
9. **Monster**: frühe Gebiete mit `LPC_MONSTER` (animiert, 4 Richtungen), später DCSS-Kacheln (Standbilder, mit Wippen/Quetschen im Code).
10. **Danksagung**: `DANK.md` im Spiel unter „Mitwirkende“ anzeigen (Pflicht wegen CC-BY/CC-BY-SA).
