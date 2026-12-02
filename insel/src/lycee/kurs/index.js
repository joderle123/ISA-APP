// Annexe Junglinster – Verzeichnis der REAL-TALK-Aktivitäten (Code aus dem Heft → eigenes Fenster statt Welt-Mission).
// Je Stunde die Form, die sie braucht. Noch nicht umgebaute Codes laufen weiter als Welt-Mission (missionen/hNN.js).
import { createKursRahmen, spielResuemeeHtml, spielText } from './rahmen.js';
import { tankSpiel } from './tank.js';
import { regelSpiel } from './regel.js';
import { busSpiel } from './bus.js';
import { lotseSpiel } from './lotse.js';
import { leiseSpiel } from './leise.js';
import { starkSpiel } from './stark.js';
import { wortSpiel } from './wort.js';
import { steuerSpiel } from './steuer.js';
import { alarmSpiel } from './alarm.js';
import { mischSpiel } from './misch.js';
import { zahlSpiel } from './zahl.js';
import { atemSpiel } from './atem.js';
import { kaltSpiel } from './kalt.js';
import { schiffSpiel } from './schiff.js';
import { ampelSpiel } from './ampel.js';
import { filmSpiel } from './film.js';
import { satzSpiel } from './satz.js';
import { beweisSpiel } from './beweis.js';
import { neuSpiel } from './neu.js';
import { koerperSpiel } from './koerper.js';
import { ichSpiel } from './ich.js';
import { grenzeSpiel } from './grenze.js';
import { stoppSpiel } from './stopp.js';
import { euleSpiel } from './eule.js';
import { anfangSpiel } from './anfang.js';
import { buehneSpiel } from './buehne.js';
import { scrollSpiel } from './scroll.js';
import { onlineSpiel } from './online.js';
import { fakeSpiel } from './fake.js';
import { nachtSpiel } from './nacht.js';
import { futterSpiel } from './futter.js';
import { bleibtSpiel } from './bleibt.js';
import { endeSpiel } from './ende.js';
import { testFr1Spiel } from './fr1.js';
import { kompassSpiel } from './kompass.js';
import { KOMPASS, KP_FARBEN } from './kompass-daten.js';
import { pruefungSpiel, FAECHER } from './pruefung.js';
import { PRUEFUNGEN } from './pruefung-daten.js';

export const KURSSPIELE = {
  'REGEL-12': { titel: 'Was hier bleibt', kicker: 'REAL TALK #00 · Stunde 1 · Die Regeln', a1: '#8ea2ff', a2: '#b48cff', runden: ['Die Kette', 'Bleibt das hier?', 'Der heiße Stuhl', '5-4-3-2-1', 'Mein Vertrag'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Gruppen-Vertrag', spiel: regelSpiel },
  'BUS-12': { titel: 'Mehr, als man sieht', kicker: 'REAL TALK #00 · Stunde 2 · Fragen und nachhaken', a1: '#5ee0b0', a2: '#7cc7ff', runden: ['Fragen-Ampel', 'Der Eisberg', 'Meine Ampel'], dauer: 'etwa 15 Minuten · 2 Teile, dann deine Fragen-Ampel', spiel: busSpiel },
  'LOTSE-3': { titel: 'Wer führt, trägt', kicker: 'REAL TALK #00 · Stunde 3 · Ein Team?', a1: '#ffd166', a2: '#ff9f43', runden: ['Blind-Lotse', 'Augen zu', 'Bis 20', 'Team-Check', 'Team-Ausweis'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Team-Ausweis', spiel: lotseSpiel },
  'LEISE-4': { titel: 'Die stille Idee', kicker: 'REAL TALK #01 · Stunde 2 · Laut oder leise', a1: '#7cc7ff', a2: '#a77bff', runden: ['Ideen-Runde', 'Du leitest', 'Mythos oder Fakt', 'Mein Profil'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Laut-leise-Profil', spiel: leiseSpiel },
  'STARK-24': { titel: 'Was nicht drinsteht', kicker: 'REAL TALK #01 · Stunde 3 · Was du kannst', a1: '#7fd67a', a2: '#ffd166', runden: ['Die Akte', 'Kehrseite', 'Stärken-Markt', 'Mein Baum', 'Mein Blatt'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Baum der Stärken als Blatt', spiel: starkSpiel },
  'WORT-6': { titel: 'Mehr als zwei Wörter', kicker: 'REAL TALK #02 · Stunde 1 · Gefühle benennen', a1: '#ff9f7a', a2: '#a77bff', runden: ['Der Übersetzer', 'Die Laut-Leiter', 'Aus aller Welt', 'Meine Wort-Leiter'], dauer: 'etwa 15 Minuten · 3 Teile, dann deine Wort-Leiter', spiel: wortSpiel },
  'STEUER-5': { titel: 'Wer fährt?', kicker: 'REAL TALK #02 · Stunde 2 · Wer sitzt am Steuer?', a1: '#ffd166', a2: '#a77bff', runden: ['Das Steuerpult', 'Unter dem Egal', 'Die Pult-Wette', 'Mein Steuerpult'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Steuerpult', spiel: steuerSpiel },
  'ALARM-3': { titel: 'Das erste Signal', kicker: 'REAL TALK #02 · Stunde 3 · Körper-Alarm', a1: '#ff8a7a', a2: '#ffd166', runden: ['Körper-Karte', 'Signal-Scanner', 'Erstes Signal', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann deine Körper-Karte', spiel: alarmSpiel },
  'MISCH-10': { titel: 'Der Deckel', kicker: 'REAL TALK #02 · Stunde 4 · Wut ist der Deckel', a1: '#ff6b5e', a2: '#5aa9ff', runden: ['Ines’ Torte', 'Wut-Übersetzer', 'Amira und Chloé', 'Meine Klappkarte'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Übersetzer zum Knicken', spiel: mischSpiel },
  'ZAHL-100': { titel: 'Das Thermometer', kicker: 'REAL TALK #03 · Stunde 1 · Die Zahl', a1: '#3ddc97', a2: '#ff5d73', runden: ['Zonen-Check', 'Druck-Tag', 'Finns Tag', 'Mein Thermometer'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Thermometer', spiel: zahlSpiel },
  'ATEM-48': { titel: 'Vier ein, acht aus', kicker: 'REAL TALK #03 · Stunde 2 · Das Puls-Labor', a1: '#7cc7ff', a2: '#3ddc97', runden: ['Puls finden', 'Sami', 'Puls-Labor', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Puls-Labor', spiel: atemSpiel },
  'KALT-30': { titel: 'Das Notfall-Set', kicker: 'REAL TALK #03 · Stunde 3 · Reiz gegen Reiz', a1: '#7cc7ff', a2: '#b48cff', runden: ['Der Wirbel', 'Stark, nicht schädlich', 'Sinnes-Labor', 'Meine Set-Karte'], dauer: 'etwa 15 Minuten · 3 Teile, dann deine Set-Karte', spiel: kaltSpiel },
  'SCHIFF-7': { titel: 'Gedanken parken', kicker: 'REAL TALK #03 · Stunde 4 · Kopfkino', a1: '#7cc7ff', a2: '#5a6cff', runden: ['Blauer Elefant', 'Kopf-Zirkel', 'Mias Nacht', 'Mein Parkschein'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Parkschein', spiel: schiffSpiel },
  'AMPEL-3': { titel: 'Dein Ampelplan', kicker: 'REAL TALK #03 · Stunde 5 · Dein Plan', a1: '#3ddc97', a2: '#ff5d73', runden: ['Finn', 'Skills-Notruf', 'Mein Ampelplan', 'Zum Falten'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Ampelplan zum Falten', spiel: ampelSpiel },
  'FILM-1': { titel: 'Zwei Filme', kicker: 'REAL TALK #04 · Stunde 1 · Film im Kopf', a1: '#ffd166', a2: '#7cc7ff', runden: ['Zwei Filme', 'Die Kette', 'Die Linie', 'Mein zweiter Film'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: filmSpiel },
  'SATZ-2': { titel: 'Der alte Satz', kicker: 'REAL TALK #04 · Stunde 2 · Alte Sätze', a1: '#ffb35c', a2: '#ff8ad8', runden: ['Leas Spuren', 'Geheime Zählung', 'Satz-Umbau', 'Meine Karte'], dauer: 'etwa 15 Minuten · 3 Teile, dann deine umgebaute Karte', spiel: satzSpiel },
  'BEWEIS-3': { titel: 'Wiegt das was?', kicker: 'REAL TALK #04 · Stunde 3 · Beweise wiegen', a1: '#ffd166', a2: '#3ddc97', runden: ['Zeigen oder fühlen?', 'Lio auf der Wippe', 'Satz für Lio', 'Mein Prüfstand'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: beweisSpiel },
  'NEU-4': { titel: 'Neuer Satz, neuer Tag', kicker: 'REAL TALK #04 · Stunde 4 · Mut-Leiter', a1: '#ffd166', a2: '#ff9f43', runden: ['Mia am Montag', 'Klein genug?', 'Meine Mut-Leiter', 'Mein Plan'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Plan', spiel: neuSpiel },
  'KOERPER-1': { titel: 'Ohne Worte', kicker: 'REAL TALK #05 · Stunde 1 · Drei Kanäle', a1: '#7cc7ff', a2: '#ffd166', runden: ['Tom sagt „Ja“', 'Ein, zwei, drei Kanäle', 'Rücken an Rücken', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: koerperSpiel },
  'ICH-2': { titel: 'Die Wort-Schere', kicker: 'REAL TALK #05 · Stunde 2 · Ohne Gift reden', a1: '#c39bff', a2: '#ff8a5c', runden: ['Treffer', 'Die Wort-Schere', 'Yusufs zweiter Versuch', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: ichSpiel },
  'GRENZE-3': { titel: 'Bauchgefühl', kicker: 'REAL TALK #05 · Stunde 3 · Mein Abstand', a1: '#5fd3a0', a2: '#7cc7ff', runden: ['Chloé lacht', 'Mein Abstand', 'Die Grenz-Skala', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: grenzeSpiel },
  'STOPP-4': { titel: 'Nein ist ein Satz', kicker: 'REAL TALK #05 · Stunde 4 · Stopp.', a1: '#ff6b6b', a2: '#ffd166', runden: ['Jana und das Foto', 'Die Jury', 'Drei Leute, drei Nein', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: stoppSpiel },
  'EULE-1': { titel: 'Hai oder Eule', kicker: 'REAL TALK #06 · Stunde 1 · Streit in Zeitlupe', a1: '#8fd16a', a2: '#ffd166', runden: ['Über die Linie', 'Fünf Tiere', 'Streit in Zeitlupe', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: euleSpiel },
  'ANFANG-2': { titel: 'Einer fängt an', kicker: 'REAL TALK #06 · Stunde 2 · Nein-Karten', a1: '#ffd166', a2: '#7cc7ff', runden: ['Der Schwarm', 'Bens drei Sekunden', 'Nein-Karten', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: anfangSpiel },
  'BUEHNE-3': { titel: 'Keine Bühne', kicker: 'REAL TALK #06 · Stunde 3 · Der Klassenchat in Zeitlupe', a1: '#c39bff', a2: '#7cc7ff', runden: ['Noahs Klick', 'Spaß, Streit oder Mobbing?', 'Der Klassenchat in Zeitlupe', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: buehneSpiel },
  'SCROLL-1': { titel: 'Wer scrollt wen?', kicker: 'REAL TALK #07 · Stunde 1 · Tricks der Apps', a1: '#7cc7ff', a2: '#c39bff', runden: ['Samis Abend', 'Stimmt das?', 'Der Ping-Turm', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: scrollSpiel },
  'ONLINE-2': { titel: 'Nur für mich', kicker: 'REAL TALK #07 · Stunde 2 · Für immer online', a1: '#c39bff', a2: '#ff8a8a', runden: ['Die Versteck-Kette', 'Janas Chat', 'Die Handgriffe', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: onlineSpiel },
  'FAKE-3': { titel: 'Die Schlagzeile', kicker: 'REAL TALK #07 · Stunde 3 · Echt oder fake?', a1: '#ffd166', a2: '#ff6b6b', runden: ['Das Bild im Klassenchat', 'Der Schlagzeilen-Check', 'Die Fake-Fabrik', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: fakeSpiel },
  'NACHT-8': { titel: 'Acht Stunden', kicker: 'REAL TALK #08 · Stunde 1 · Nachtmodus', a1: '#7c8cff', a2: '#c39bff', runden: ['Die Schlaf-Linie', 'Amira wehrt sich', 'Amiras Zimmer um 1:50', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: nachtSpiel },
  'FUTTER-2': { titel: 'Treibstoff', kicker: 'REAL TALK #08 · Stunde 2 · Essen, Trinken, Bewegen', a1: '#7dffb0', a2: '#ffd166', runden: ['Yusufs Tank', 'Der Treppen-Test', 'Das Rucksack-Rennen', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: futterSpiel },
  'BLEIBT-3': { titel: 'Das Jahres-Museum', kicker: 'REAL TALK #08 · Stunde 3 · Was bleibt', a1: '#ffd166', a2: '#c39bff', runden: ['Lio im September und im Juni', 'Das Jahres-Museum', 'Kurve und Post', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: bleibtSpiel },
  'ENDE-4': { titel: 'Stärken-Post zum Abschied', kicker: 'REAL TALK #08 · Stunde 4 · Letzte Stunde', a1: '#ff8a8a', a2: '#ffd166', runden: ['Chloé an der Tür', 'Die Stärken-Post', 'Mein Netz und der letzte Kreis', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Blatt', spiel: endeSpiel },
  // Prüfungs-Training (Auftrag 30.11.2026): Français · Module 1 – kein REAL TALK, eigene Reihe (reihe/badge in kurs-missionen.json)
  'TEST-FR1': { titel: 'Prêt pour le test !', kicker: 'Français · Module 1 · Prüfungs-Training', a1: '#5ec8ff', a2: '#b48cff', runden: ['Les jours', 'L’heure', 'Emploi du temps', 'Être et avoir', 'Aller', 'Texte inconnu', 'Mon texte', 'Test blanc'], dauer: 'jeden Tag etwa 10 Minuten · so oft du willst', spiel: testFr1Spiel },
  'TANK-6': { titel: 'Reserve', kicker: 'REAL TALK #01 · Stunde 1 · Leerer Tank', a1: '#ffb35c', a2: '#ff6f61', runden: ['Montag', 'Dienstag', 'Mittwoch', 'Mein Tag', 'Mein Tank-Check'], dauer: 'etwa 30 Minuten · 4 Runden, dann dein Tank-Check', spiel: tankSpiel },
};

// Kompass-Vertiefungen (Auftrag 1.12.2026): je Kapitel der Kompass-Hefte ein Spiel, Inhalte in kompass-daten.js
for (const [code, d] of Object.entries(KOMPASS)) {
  const f = KP_FARBEN[d.nr];
  KURSSPIELE[code] = { titel: d.titel, kicker: 'Kompass #' + d.heft + ' · Kapitel ' + d.nr + ' · Vertiefung', a1: f[0], a2: f[1], runden: d.teile.map((t) => t.t),
    dauer: 'etwa ' + Math.max(10, d.teile.length * 3) + ' Minuten · ' + d.teile.length + ' Teile, dann Kapitel-Check und dein Blatt', spiel: kompassSpiel({ ...d, code, a1: f[0], a2: f[1], akzent: f[2] }) };
}

// Prüfungs-Trainings (Auftrag 2.12.2026): je Fach und Modul ein Lernweg wie TEST-FR1, Inhalte in pt-*.js
for (const [code, d] of Object.entries(PRUEFUNGEN)) {
  KURSSPIELE[code] = { titel: d.titel, kicker: FAECHER[d.fach].name + ' · ' + FAECHER[d.fach].modul + ' ' + d.nr + ' · Prüfungs-Training', a1: d.a1, a2: d.a2, runden: d.etappen.map((e) => e.t).concat('Probe-Test'),
    dauer: 'jeden Tag etwa 10 Minuten · so oft du willst', spiel: pruefungSpiel(d) };
}

export function createKurs({ ui, ton, vib, zustand, sichern, api }) {
  const rahmen = createKursRahmen({ ui, ton, vib, zustand, sichern });
  // startet die Aktivität; fertig(eintrag) speichert das Resümee. Ergebnis: 'fertig' (zum ersten Mal ganz durch), 'pause' oder 'zu'
  async function starten(code, { fertig }) {
    const k = KURSSPIELE[code]; if (!k) return null;
    const stand = rahmen.speicher(code);
    const R = rahmen.oeffne({ code, kicker: k.kicker, titel: k.titel, a1: k.a1, a2: k.a2, runden: k.runden });
    R.spielerName = (zustand() || {}).name || '';
    const andere = (c) => { const km = (((zustand() || {}).merke || {}).km || {}); return (km.spiele || {})[c] || null; };
    const spiel = k.spiel({ R, stand, look: api.look ? api.look() : {}, sichern, fertig, andere, jetons: (n, w) => { if (api.jetons) api.jetons(n, w); } });
    try {
      const erg = await spiel.lauf();
      R.schliessen();
      return erg || 'zu';
    } catch (e) {
      if (e && e.zu) { sichern(); return 'pause'; }
      R.schliessen();
      throw e;
    }
  }
  return { hat: (code) => !!KURSSPIELE[code], info: (code) => KURSSPIELE[code], starten, resuemeeHtml: spielResuemeeHtml, text: spielText, offen: () => rahmen.offen() };
}
