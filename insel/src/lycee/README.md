# Annexe Junglinster – die Schule als Lernort

Eine 3D-Schule zum Herumlaufen, ohne Story. Die Jugendlichen üben dort im eigenen Tempo, was sie im
Unterricht lernen: Fach-Module (Deutsch, Mathe, Français), Prüfungs-Training und die Kompass-Kapitel.
In der Pause gibt es Spiele. Jetons gibt es nur fürs Lernen.

**Spielen:** `dist/lycee.html` im Browser öffnen (eine Datei, läuft ohne Internet, auch auf dem iPad).
**Bauen:** `node build-lycee.mjs` (FR/EN: siehe `build-lycee.mjs`).
**Online:** Repo `annexe-junglinster` (`lycee.html`, Anleitung `LEHRPERSONEN.md`).

## So ist die Schule aufgebaut (Stand Dezember 2026)
Start in der **Eingangshalle**. Es gibt keinen Bus, keine Kapitel und keine Gespräche.
Oben links steht immer, wofür der Raum da ist.

| Ort | Wofür |
|---|---|
| Halle: **Das Brett** | Code der Lehrperson eintippen, „Weiter, wo ich aufgehört habe“, „Mein Jahr“, „Wo ist was?“ |
| **Saal 1.04 / 1.06** | Eigener Platz: Arbeitsblätter und Lektionen. Tafel: Prüfungs-Training |
| **CDI, Lesesaal** | Ruhig üben und lesen |
| **Aula** | Kompass-Kapitel vor der Bühne |
| **Lehrerzimmer** | Laptop auf dem Tisch: Lehrer-Ansicht (Ergebnisse auf diesem Gerät) |
| **Kantine** (Westhälfte) | Pausenraum: Tischkicker, Billard, Darts, Spielautomat, Tanzfläche, Rekord-Tafel, Pokale |
| **Hof, Turnhalle, Stade** | Streetball 3 gegen 3, Basketball, Tischtennis, Skaten, Volleyball, Straßenfußball 5 gegen 5 im Käfig, Elfmeter |
| **Spind** (Gang) | Garderobe und Shop |

Statisten laufen nur im Hintergrund. Uhrzeit und Jahreszeit folgen dem echten Datum
(Herbstlaub, Schnee im Winter, Halloween- und Weihnachtsdeko). Es ist immer Schultag, die Uhr steht auf der Pause.

## Codes (Brett oder 🎟)
- `KPhh-n`: Kompass-Heft hh, Kapitel n (z. B. `KP05-3`)
- `TEST-DE1`…`TEST-DE9`, `TEST-MA1`…`TEST-MA9`, `TEST-FR1`…`TEST-FR9`: Prüfungs-Training
- `DEUTSCH`, `MATHE`, `FRANCAIS`, optional mit Modul (`MATHE-4`): nächste Lektion im Fach
- `LEHRER`: Lehrer-Ansicht

Der zuletzt eingegebene Code bleibt als „Dein Auftrag“ am Brett stehen.

## Speicherstand
Figur, Garderobe, Jetons, Kompass- und Trainings-Ergebnisse bleiben erhalten (Speicherschlüssel und
Schritt-IDs werden nie umbenannt). Alte Spielstände mit Story-Daten laden weiter. Die alten Felder
werden einfach nicht mehr benutzt.

## Stil
„Premium-Stilisiert“ wie die Insel (docs/STIL.md): Toon-Licht, Konturen, warmes Kantenlicht,
gemalter Himmel, Bloom. Flache Low-Poly-Modelle (Quaternius, Kenney – CC0, siehe `modelle/LIZENZ.md`).

## Dateien
- **Kern:** `spiel.js` (Ablauf, Lernorte, Brett, Mein Jahr), `ui.js` (Oberfläche), `main.js`, `shell.html`, `stil.css`
- **Welt:** `welt.js` (Gebäude, Räume, Schilder), `campus.js`, `details.js`, `einrichtung.js`, `natur.js`,
  `requisiten.js`, `verkehr.js`, `autos.js`, `tiere.js`, `hund.js`, `pfuetzen.js`, `laubhaufen.js`, `schneemann.js`
- **Figuren und Bewegung:** `figuren.js`, `frisur.js`, `steuerung.js`, `tanz.js`, `mitspieler.js` (Gegner bei den Pausenspielen)
- **Lernen:** `kursmission.js` (🎟-Fenster, Brett-Codes, Lehrer-Ansicht), `kurs/` (Kompass, Prüfungs-Training,
  siehe `kurs/PRUEFUNG-ANLEITUNG.md`), `lektionen.js`, `blaetter.js`, `mathe.js`, `deutsch.js`, `lernen.js`, `lesestoff.js`
- **Pause:** `pausenraum.js` (Plätze in der Kantine), `kicker3d.js`, `billard.js` (Effet, Ansicht von oben), `darts.js` (301),
  `arcade.js`, `korb3d.js`, `streetball.js` (3 gegen 3), `fussball5.js` (Straßenfußball im Käfig: Banden, Tricks, Style, Flow), `tt3d.js` (Hilfe-Ring),
  `volley.js`, `elfmeter.js`, `ball.js`, `interaktion.js` (Dinge benutzen); Skaten mit Hilfe-Modus in `steuerung.js`
- **Belohnung:** `belohnungen.js`, `garderobe.js`, `shop.js`, `pass.js`, `pokale.js`, `haustier.js`

Die Story-Dateien (Kapitel 1–10, Situationen, Dorf, REAL-TALK-Missionen) wurden beim Umbau im Dezember 2026
entfernt. Sie sind im Git-Verlauf noch vorhanden.
