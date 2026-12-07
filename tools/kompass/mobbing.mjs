// KOMPASS #10 „Mobbing“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Vorgehen von Kompass #01 Kapitel 1 (siehe README.md). Pilot für die neuen Themen #09–#15.
//   1 Was ist Mobbing? · 2 Wenn es mich trifft · 3 Hinschauen und handeln · 4 Mobbing im Netz
//   node tools/kompass/mobbing.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Rollen, Experimente, Regeln, Rollenspiele für Hilfe holen).
// Die Online-Kapitel KP10-1 … KP10-4 (insel/src/lycee/kurs/kp10.js) vertiefen allein, mit anderen Beispielen.
// Schutzregeln: keine echten Fälle, niemand spielt die Person, die gemobbt wird (dafür gibt es Kim aus Papier), Rollen nur per Karte.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): g = #05 Grenzen, n = #07 Netz, f = #02 Gefühle
const FIG = { g: peepsLaden('peeps-grenzen.json'), n: peepsLaden('peeps-netz.json'), f: peepsLaden('peeps-gefuehle.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Was ist Mobbing?', 'Erkennen und benennen'],
  2: ['Wenn es mich trifft', 'Hilfe holen ist stark'],
  3: ['Hinschauen und handeln', 'Gemeinsam gegen Mobbing'],
  4: ['Mobbing im Netz', 'Fair bleiben, Hilfe holen'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '10', thema: 'Mobbing', KAP, peep, fussText: 'Es ist nie deine Schuld. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// ---------------------------------------------------------------- Inhalte
const MERKMALE = [['🔁', 'Immer wieder', 'Es passiert nicht einmal, sondern oft, über Wochen.'], ['🎯', 'Mit Absicht', 'Es ist kein Versehen. Jemand will verletzen oder ausschließen.'], ['⚖️', 'Ungleich stark', 'Die Person kann sich kaum wehren. Oft sind es mehrere gegen eine.']];
// [Situation, Anzahl Merkmale, Lösung]
const PROBE = [
  ['Jemand rempelt dich im Gang an, aus Versehen. Er sagt „Sorry“.', 0, 'kein Mobbing'],
  ['Jeden Morgen verstecken drei Jungs Elifs Federmäppchen. Sie lachen, wenn sie sucht.', 3, 'Mobbing'],
  ['Noah und Tiago streiten laut über ein Fußballspiel. Morgen spielen sie wieder zusammen.', 1, 'Streit'],
  ['Seit Wochen sagt die ganze Gruppe „Iiih“, wenn Mateo sich neben sie setzt.', 3, 'Mobbing'],
  ['Inès ist wütend und sagt einmal zu Ben: „Du nervst!“', 1, 'nicht nett, aber kein Mobbing'],
  ['Über Aylin geht seit zwei Wochen ein Gerücht herum. Immer mehr erzählen es weiter.', 3, 'Mobbing'],
  ['Luca macht einen Witz über Mias Mütze. Mia lacht und macht einen Witz zurück.', 0, 'Spaß'],
  ['Bei jeder Gruppenarbeit sagen alle: „Nicht mit Pit!“', 3, 'Mobbing'],
];
const WOCHE = [['Mo', '🪑', 'Keiner setzt sich neben Kim.'], ['Di', '🗣️', 'Jemand ruft: „Iiih, Kim!“'], ['Mi', '📱', 'Ein Foto von Kim wird im Chat ausgelacht.'], ['Do', '😂', 'Alle lachen, als Kim an die Tafel geht.'], ['Fr', '⚽', 'Beim Fußball wählt niemand Kim.']];
const ENTSCHULDIGUNGEN = ['Sorry, Kim, das war nicht so gemeint.', 'Tut mir leid, ich habe nur mitgelacht.', 'Entschuldigung, ich lösche das Foto.', 'Es tut mir leid, dass ich nichts gesagt habe.', 'Sorry. Du kannst morgen in meinem Team spielen.'];
// Teilnehmerrollen (nach Salmivalli u. a. 1996), in einfachen Worten; die Person, die gemobbt wird, ist immer Kim aus Papier
const ROLLEN = [['👑', 'Anführer/in', 'fängt an'], ['🤜', 'Mitmacher/in', 'macht mit'], ['👏', 'Anfeuerer/in', 'lacht, klatscht'], ['🙈', 'Zuschauer/in', 'schaut weg, sagt nichts'], ['🛡️', 'Helfer/in', 'hilft Kim']];
const ROLLEN_HALTUNG = ['Zeig mit dem Finger auf Kim. Kein Wort, keine Beleidigung.', 'Stell dich dicht neben die Anführerin oder den Anführer.', 'Halte dir lachend die Hand vor den Mund.', 'Dreh dich halb weg und schau aufs Handy oder auf den Boden.', 'Stell dich zu Kim und streck eine Hand zu Kim aus.'];
// [Zeichen, Ort, Szene, einziger Satz für das Szenen-Theater (keine Beleidigung)]
const SZENEN = [['🧢', 'In der Pause', 'Kims Mütze wird herumgeworfen.', 'Fang! Hier rüber!'], ['🍽️', 'In der Kantine', 'Kim kommt mit dem Tablett. Alle sagen: „Besetzt!“', 'Besetzt! Alles besetzt!'], ['🚌', 'Im Bus', 'Hinter Kim wird getuschelt und gelacht.', 'Psst, schau mal, da vorne.'], ['🏐', 'Im Sport', 'Kim wird als Letzte oder Letzter gewählt.', 'Na gut, dann halt Kim.'], ['🎤', 'Vor der Klasse', 'Jemand macht Kims Stimme nach.', 'Hört mal, so redet Kim!'], ['📱', 'Am Handy', 'Ein Foto von Kim geht herum.', 'Habt ihr das gesehen? Schickt es weiter!']];

const STARK = [['💚', 'Es ist nicht deine Schuld.'], ['🤝', 'Ich bin auf deiner Seite.'], ['🚶', 'Komm, wir gehen zusammen zum SePAS.'], ['🍽️', 'Setz dich zu uns.'], ['🙅', 'Was die sagen, stimmt nicht.'], ['❓', 'Willst du darüber reden?'], ['📞', 'Du kannst auch 116 111 anrufen.'], ['🌟', 'Du bist okay, so wie du bist.']];
const NICHT_HILFT = ['Wehr dich halt!', 'Ignorier das einfach.', 'Selbst schuld.', 'Stell dich nicht so an.', 'Das ist doch nur Spaß.'];
const HILFE_SATZ = [['🙋', 'Ansprechen', '„Haben Sie kurz Zeit? Es ist wichtig.“'], ['📍', 'Was passiert', '„Seit zwei Wochen nehmen mir zwei in der Pause …“'], ['💬', 'Wie es mir geht', '„Ich habe Angst, in die Schule zu gehen.“'], ['🎯', 'Was ich mir wünsche', '„Ich will, dass es aufhört. Helfen Sie mir?“']];
// Situationskarten für das Hilfe-Gespräch: immer eine erfundene Figur
const HILFE_KARTEN = [
  ['🎒', 'Du bist Elif.', 'Seit drei Wochen versteckt jemand jeden Morgen deine Sachen.'],
  ['🍽️', 'Du bist Pit.', 'In der Kantine sagen alle „Besetzt!“, wenn du kommst.'],
  ['🗣️', 'Du bist Aylin.', 'Über dich geht ein Gerücht herum, das nicht stimmt.'],
  ['📱', 'Du bist Mateo.', 'Im Klassenchat lachen alle über ein Foto von dir.'],
  ['👭', 'Du bist Lea.', 'Deine Freundin Inès wird jeden Tag ausgelacht. Du machst dir Sorgen.'],
  ['🚌', 'Du bist Noah.', 'Im Bus nehmen dir zwei Ältere jeden Tag die Mütze weg.'],
];
const HAND_IDEEN = [['👨‍👩‍👧', 'Familie'], ['🧑‍🏫', 'Klassenlehrer/in'], ['🧡', 'SePAS'], ['👫', 'Freundin, Freund'], ['⚽', 'Trainer/in'], ['📞', '116 111']];

const UMFRAGE = ['Ich finde es nicht okay, wenn jemand immer wieder fertiggemacht wird.', 'Ich würde gern helfen, wenn ich Mobbing sehe.', 'Ich weiß nicht genau, wie ich helfen kann.'];
const WEGE = [['🙅', 'Nicht mitmachen', 'nicht lachen, nicht klatschen, nichts weiterleiten'], ['🚶', 'Kim rausholen', '„Kim, kommst du? Frau Weber sucht dich.“'], ['✋', 'Stopp sagen', '„Hört auf. Das ist nicht lustig.“ Nur, wenn es sicher ist.'], ['👫', 'Andere mitnehmen', '„Komm, wir gehen zusammen hin.“'], ['🧑‍🏫', 'Hilfe holen', 'Lehrperson, Aufsicht, SePAS'], ['💬', 'Später nachfragen', '„Alles okay? Ich hab das gesehen.“']];
const REGELN = [['🙅', 'Wir mobben niemanden.'], ['🛡️', 'Wir helfen, wenn jemand gemobbt wird.'], ['🤝', 'Wir lassen niemanden allein oder außen vor.'], ['🧑‍🏫', 'Wenn wir Mobbing sehen, sagen wir es einer erwachsenen Person.'], ['😶', 'Wir lachen nicht mit, wenn jemand ausgelacht wird.'], ['📵', 'Wir posten keine Fotos oder Videos von anderen ohne Erlaubnis.'], ['✋', 'Wenn jemand „Stopp“ sagt, hören wir auf.'], ['🗣️', 'Hilfe holen ist bei uns kein Petzen.']];

const NOTFALL = [['🛑', 'Nicht antworten', 'Handy umdrehen. Atmen. Nicht zurückschreiben.'], ['📸', 'Sichern', 'Screenshot machen, mit Datum und Namen.'], ['🚩', 'Melden und blockieren', 'In der App melden. Die Person blockieren.'], ['🗣️', 'Erzählen', 'Einer erwachsenen Person alles zeigen.']];
// Chat-Karten für den Notfall-Plan: [Absender, Nachricht, Zusatz]
const CHATS = [
  ['Klassengruppe 7B', 'Wer findet Kim auch peinlich? 😂😂', '14 Leute haben das gelesen'],
  ['unbekannt', 'Morgen nach der Schule bist du dran.', 'neue Nummer'],
  ['Spiel-Chat', 'Kick den Noob raus!!! Keiner will mit dir spielen.', 'schon zum dritten Mal'],
  ['Umfrage', 'Wer ist die peinlichste Person der Klasse? 📊', '9 Stimmen'],
  ['Fake-Profil', 'Ein Profil mit deinem Foto postet komische Sachen.', 'du hast es nicht gemacht'],
  ['Gruppe „ohne Elif“', 'Pssst, Elif darf das hier nicht sehen 🤫', 'jemand hat es dir geschickt'],
];
const POST_GEMEIN = ['😂😂😂', 'lol, peinlich', 'Hat das ein Baby gemalt?'];
const GEGENREDE = [['💚', 'Mir gefällt das Bild!'], ['🎨', 'Die Farben sind richtig schön.'], ['🛑', 'Hört auf. Das ist nicht lustig.'], ['🙋', 'Würdet ihr euch selbst so einen Kommentar wünschen?'], ['👍', 'Stark, dass du es zeigst.'], ['🤝', 'Kim, lass dich nicht ärgern.']];
const SINNE = [[5, '👀', 'Dinge, die du siehst'], [4, '✋', 'Dinge, die du spürst'], [3, '👂', 'Geräusche, die du hörst'], [2, '👃', 'Dinge, die du riechst'], [1, '🌬️', 'ruhiger Atemzug']];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112 · Polizei 113', 'bei Gefahr, sofort']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const MOB_CSS = `
.merkmale { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.merkmale > div { border-radius: 4mm; padding: 3mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.merkmale .kopf3 { display: flex; align-items: center; gap: 2mm; }
.merkmale .f { width: 7mm; height: 7mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 11pt 'Bricolage'; flex: none; }
.merkmale .e { font-size: 18pt; } .merkmale b { font: 700 12.5pt 'Bricolage'; color: var(--k); } .merkmale span.t { font-size: 9.8pt; }
table.probe { width: 100%; border-collapse: collapse; flex: none; }
table.probe th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.probe th .e { display: block; font-size: 13pt; }
table.probe td { border-top: 0.3mm solid var(--linie); padding: 1.7mm 1.5mm; font-size: 10.3pt; }
table.probe td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.probe td.c { width: 15mm; text-align: center; } table.probe td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.probe td.m { width: 17mm; text-align: center; } table.probe td.m i { display: inline-block; width: 6mm; height: 6mm; border: 0.6mm solid #d4446c; border-radius: 50%; }
.woche { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.woche > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm; display: grid; gap: .8mm; justify-items: center; text-align: center; font-size: 9.3pt; align-content: start; }
.woche b { font: 700 10pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 99px; padding: .2mm 3mm; }
.woche .e { font-size: 16pt; }
.kims { display: grid; grid-template-columns: 1fr auto 1fr; gap: 4mm; align-items: center; flex: none; }
.kims > div { display: grid; justify-items: center; gap: 1mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.kims svg { height: 56mm; width: auto; }
.kims .pfeil { font: 700 24pt 'Bricolage'; color: var(--km); }
.rollen5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.rollen5 > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; font-size: 9pt; align-content: start; background: #fff; }
.rollen5 .e { font-size: 20pt; line-height: 1.1; } .rollen5 b { font: 700 10.5pt 'Bricolage'; color: var(--k); }
.rollen5 .ok { display: flex; gap: 1mm; align-items: center; font-size: 8pt; color: var(--leise); margin-top: .8mm; }
.rollen5 .ok i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.szenen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5mm 3mm; flex: none; }
.szenen > span { display: flex; gap: 1.8mm; align-items: center; font-size: 9.6pt; border-bottom: 0.3mm solid var(--linie); padding: 1mm 0; }
.szenen .e { font-size: 13pt; } .szenen b { color: var(--k); }
.kreis3 { display: flex; flex-wrap: wrap; gap: 2mm; flex: none; }
.kreis3 span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.4mm 4mm; font-weight: 700; font-size: 11pt; }
.mass2 { display: grid; grid-template-columns: auto 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.mass2 .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass2 b { font: 700 11.5pt 'Bricolage'; } .mass2 .e { font-size: 14pt; }
.mass2 .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass2 .z i { width: 18mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.nicht { display: flex; flex-wrap: wrap; gap: 1.5mm 2mm; align-items: center; flex: none; }
.nicht .lab { font-size: 10pt; color: var(--leise); width: 100%; }
.nicht span:not(.lab) { background: #fbe3ea; color: #b23157; border-radius: 99px; padding: .8mm 3mm; font-weight: 700; font-size: 10pt; text-decoration: line-through; text-decoration-thickness: 0.35mm; }
.satz4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.satz4 > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1.2mm; color: #fff; align-content: start; }
.satz4 .sn { font: 700 20pt/1 'Bricolage'; opacity: .85; } .satz4 .e { font-size: 16pt; }
.satz4 b { font: 700 11.5pt 'Bricolage'; } .satz4 .bsp { font-size: 9.6pt; font-style: italic; background: rgba(255,255,255,.2); border-radius: 2mm; padding: 1mm 1.5mm; }
table.beob { width: 100%; border-collapse: collapse; flex: none; }
table.beob th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.beob th .e { display: block; font-size: 12pt; }
table.beob td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; font-size: 10.3pt; font-weight: 700; }
table.beob td.c { text-align: center; } table.beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.hand { display: grid; grid-template-columns: 78mm 1fr; gap: 5mm; align-items: center; flex: none; }
.hand svg { width: 100%; height: auto; }
.hand .ideen { display: grid; gap: 1.5mm; }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
table.umfrage { width: 100%; border-collapse: collapse; flex: none; }
table.umfrage th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; text-transform: uppercase; letter-spacing: .04em; }
table.umfrage td { border-top: 0.3mm solid var(--linie); padding: 2.2mm 1.5mm; font-size: 10.5pt; }
table.umfrage td.n { width: 6mm; font: 700 10pt 'Bricolage'; color: var(--k); }
table.umfrage td.c { width: 30mm; text-align: center; } table.umfrage td.c i { display: inline-block; width: 15mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.umfrage td.c i.v { border-color: #a35f00; background: #fdf0d8; }
.wege { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.wege > div { border: 0.45mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; grid-template-columns: 8mm 1fr; gap: .5mm 2mm; align-items: start; }
.wege .e { font-size: 16pt; grid-row: span 2; } .wege b { font: 700 11pt 'Bricolage'; color: var(--k); } .wege span.bsp { font-size: 9.2pt; }
.wege .ok { grid-column: 2; display: flex; gap: 1.2mm; align-items: center; font-size: 8pt; color: var(--leise); }
.wege .ok i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.regeln { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 4mm; flex: none; }
.regeln > div { display: grid; grid-template-columns: 7mm 8mm 1fr 6mm; gap: 1.5mm; align-items: center; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 2mm 2.5mm; font-size: 10.3pt; font-weight: 700; min-height: 13mm; }
.regeln .n { font: 700 11pt 'Bricolage'; color: var(--k); } .regeln .e { font-size: 14pt; }
.regeln i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 50%; }
.baum { flex: none; }
.baum svg { width: 100%; height: auto; display: block; }
.notfall { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.notfall > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1mm; justify-items: start; color: #fff; align-content: start; }
.notfall .sn { font: 700 20pt/1 'Bricolage'; opacity: .85; } .notfall .e { font-size: 18pt; } .notfall b { font: 700 12pt 'Bricolage'; } .notfall span:last-child { font-size: 9.6pt; }
.handy { border: 1.2mm solid #1b2233; border-radius: 7mm; padding: 5mm 3.5mm 4mm; background: #f5f7fa; display: grid; gap: 2mm; align-content: start; position: relative; }
.handy::before { content: ""; position: absolute; top: 1.6mm; left: 50%; width: 12mm; height: 1.4mm; margin-left: -6mm; border-radius: 99px; background: #1b2233; }
.post { background: #fff; border-radius: 3mm; padding: 2.5mm; display: grid; gap: 1.5mm; }
.post .wer { display: flex; align-items: center; gap: 2mm; font-weight: 700; font-size: 10pt; }
.post .wer i { width: 7mm; height: 7mm; border-radius: 50%; background: var(--km); display: inline-block; }
.post .bild { height: 24mm; border-radius: 2mm; background: linear-gradient(135deg, #fdf0d8, #fbe3ea 50%, #dcf2ec); display: grid; place-items: center; font-size: 26pt; }
.komm { background: #fff; border-radius: 3mm 3mm 3mm 1mm; padding: 1.6mm 2.5mm; font-size: 9.8pt; display: flex; gap: 2mm; align-items: center; }
.komm .wer { font-weight: 700; color: var(--leise); font-size: 8.5pt; }
.komm.gut { background: #dcf2ec; border: 0.4mm dashed #0e8a73; min-height: 9mm; color: #0b6b59; font-weight: 700; }
.zwei-handy { display: grid; grid-template-columns: 68mm 1fr; gap: 5mm; align-items: start; flex: none; }
.sinne { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.sinne > div { border-radius: 3.5mm; padding: 2.5mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; background: var(--kz); font-size: 9.3pt; }
.sinne .z { font: 700 22pt/1 'Bricolage'; color: var(--k); } .sinne .e { font-size: 15pt; }
.hilfeseite { display: grid; gap: 2.5mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 14mm 1fr; gap: 3mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 3mm 4mm; }
.hilfeseite .e { font-size: 24pt; text-align: center; } .hilfeseite b { font: 700 14pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 10.5pt; color: var(--leise); }
.hilfeseite .l { display: inline-block; width: 40mm; border-bottom: 0.3mm solid var(--linie); height: 5mm; vertical-align: bottom; }
.gesichter5 { display: flex; justify-content: space-around; font-family: 'Noto Color Emoji'; font-size: 18pt; }
.atemtakt { display: grid; grid-template-columns: 4fr 6fr; gap: 2mm; flex: none; }
.atemtakt > div { border-radius: 3mm; padding: 2mm 3mm; display: grid; gap: 1.2mm; }
.atemtakt b { font: 700 11pt 'Bricolage'; }
.atemtakt .z { display: flex; gap: 1.5mm; } .atemtakt .z span { flex: 1; height: 8mm; border-radius: 2mm; display: grid; place-items: center; font: 700 11pt 'Bricolage'; background: rgba(255,255,255,.75); }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 6mm; text-align: center; font: 700 22pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 12pt 'Atkinson'; opacity: .9; margin-top: 2mm; }
`;

// ---------------------------------------------------------------- Grafiken
// Kim: eine Papierfigur (glatt oder zerknittert). Neutraler Blick, kein trauriges Gesicht.
const KIM_PFAD = 'M36 40 H64 Q72 40 79 47 L93 61 Q98 67 92 71 Q87 75 82 70 L70 58 V84 L78 127 Q79 136 71 136 Q65 136 63 130 L50 96 L37 130 Q35 136 29 136 Q21 136 22 127 L30 84 V58 L18 70 Q13 75 8 71 Q2 67 7 61 L21 47 Q28 40 36 40 Z';
function kimSvg(knitter = false, farbe = '#fdf0d8') {
  let s = `<svg viewBox="0 0 100 140"><circle cx="50" cy="22" r="15" fill="${farbe}" stroke="#1b2233" stroke-width="1.4"/><path d="${KIM_PFAD}" fill="${farbe}" stroke="#1b2233" stroke-width="1.4" stroke-linejoin="round"/>`;
  s += `<circle cx="44.5" cy="20" r="1.6" fill="#1b2233"/><circle cx="55.5" cy="20" r="1.6" fill="#1b2233"/><path d="M45 28h10" stroke="#1b2233" stroke-width="1.2" stroke-linecap="round"/>`;
  if (knitter) {
    const falten = ['M12 64 L30 70 L44 62 L60 74 L88 64', 'M34 48 L48 56 L58 46 L70 54', 'M32 92 L44 100 L52 90 L68 104', 'M26 118 L36 112 L42 124', 'M58 116 L66 124 L74 114', 'M38 14 L48 26 L62 16', 'M31 80 L50 74 L69 84', 'M40 36 L52 44 L62 36'];
    s += falten.map((d) => `<path d="${d}" fill="none" stroke="#8a7a5c" stroke-width="0.8" stroke-linejoin="round" opacity=".85"/>`).join('');
  }
  return s + '</svg>';
}
// Hilfe-Hand: fünf Finger mit Kreisen für einen Anfangsbuchstaben
function handSvg() {
  const finger = [[20, 38, 16, 50], [38, 20, 17, 66], [57, 12, 17, 72], [76, 22, 17, 62]];
  let s = '<svg viewBox="0 0 124 126">';
  s += finger.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#fff" stroke="#0e8a73" stroke-width="1.3"/>`).join('');
  s += `<rect x="92" y="62" width="16" height="44" rx="8" transform="rotate(40 100 84)" fill="#fff" stroke="#0e8a73" stroke-width="1.3"/>`;
  s += `<rect x="20" y="64" width="73" height="56" rx="18" fill="#fff" stroke="#0e8a73" stroke-width="1.3"/>`;
  s += `<rect x="21" y="62" width="14" height="5" fill="#fff"/><rect x="39" y="62" width="15" height="5" fill="#fff"/><rect x="58" y="62" width="15" height="5" fill="#fff"/><rect x="77" y="62" width="15" height="5" fill="#fff"/>`;
  s += [[28, 50], [46.5, 31], [65.5, 23], [84.5, 33], [107.5, 75]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.2" fill="#dcf2ec" stroke="#0e8a73" stroke-width=".8" stroke-dasharray="1.6 1.2"/><text x="${x}" y="${y + 13.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#0e8a73">${i + 1}</text>`).join('');
  s += `<text x="56" y="94" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7.5" fill="#0e8a73">Meine</text><text x="56" y="103" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7.5" fill="#0e8a73">Hilfe-Hand</text>`;
  return s + '</svg>';
}
// Weiterleit-Baum: jede Person schickt an zwei weiter
function baumSvg() {
  const W = 280, H = 92, runden = 4, farbe = '#d4446c';
  let linien = '', punkte = '', text = '';
  const x = (r) => 16 + r * 42;
  const ys = (r) => { const n = 2 ** r; return Array.from({ length: n }, (_, i) => 6 + ((i + 0.5) * (H - 18)) / n); };
  for (let r = 0; r <= runden; r++) {
    const y = ys(r);
    if (r < runden) { const y2 = ys(r + 1); y.forEach((yy, i) => { linien += `<path d="M${x(r)} ${yy} L${x(r + 1)} ${y2[2 * i]} M${x(r)} ${yy} L${x(r + 1)} ${y2[2 * i + 1]}" stroke="#f2b3c5" stroke-width=".7" fill="none"/>`; }); }
    y.forEach((yy) => { punkte += `<circle cx="${x(r)}" cy="${yy}" r="${r === 0 ? 3.4 : 2.1}" fill="${r === 0 ? '#1f2b4d' : farbe}"/>`; });
    text += `<text x="${x(r)}" y="${H - 2}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.4" fill="#1f2b4d">${r === 0 ? 'Start' : 'Runde ' + r}</text>`;
  }
  const summe = [1, 3, 7, 15, 31];
  summe.forEach((n, r) => { text += `<text x="${x(r) + (r === 0 ? 0 : 0)}" y="${H + 6}" text-anchor="middle" font-family="Atkinson" font-size="4.6" fill="#5b6474">${n} ${n === 1 ? 'Person' : 'Personen'}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H + 9}">${linien}${punkte}${text}<text x="${x(runden) + 12}" y="${H / 2 - 4}" font-family="Bricolage" font-weight="700" font-size="7" fill="${farbe}">… nach 5 Runden</text><text x="${x(runden) + 12}" y="${H / 2 + 5}" font-family="Bricolage" font-weight="700" font-size="7" fill="${farbe}">schon 63!</text></svg>`;
}

// ---------------------------------------------------------------- kleine Bausteine
const hilfeLeiste = () => `<div class="hilfe-leiste"><b>Hilfe:</b><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116 111</span><span><span class="e">💻</span>BEE SECURE 8002 1234</span></div>`;
const kreisEin = (l) => `<div class="kreis3">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Mobbing erkennen, Hilfe holen, hinschauen und handeln, auch im Netz', [['n:u-ines', 80], ['g:u-tom', 82], ['g:u-lio', 60], ['n:u-mia', 80], ['g:u-yusuf', 82], ['n:u-amira', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Nicht jeder Streit und nicht jeder blöde Witz ist Mobbing. Mobbing heißt: Eine Person wird immer wieder und mit Absicht fertiggemacht, und sie kann sich kaum wehren. In diesem Kapitel lernst du drei Merkmale, machst ein Experiment mit Kim aus Papier und baust Standbilder: Wer ist bei Mobbing alles dabei?', [
    ['1.1', 'Die Drei-Finger-Probe', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.2', 'Das Knitter-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['1.3', 'Standbilder: Wer macht was?', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.4', 'Rolle abschütteln', meta(['uhr', '10 Min'], ['klasse', 'Klasse'])],
  ], 'Wann ist es Mobbing, und wer ist alles dabei?', 'g:k3-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Die Drei-Finger-Probe', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Mobbing hat drei Merkmale. Merk sie dir mit drei Fingern.</p>
    <div class="merkmale">${MERKMALE.map(([e, t, b], i) => `<div><span class="kopf3"><span class="f">${i + 1}</span><span class="e">${e}</span><b>${t}</b></span><span class="t">${b}</span></div>`).join('')}</div>
    ${aktion('klasse', 'So geht die Probe', ['Alle stehen. Eure Lehrerin oder euer Lehrer liest eine Situation vor.', 'Zeig mit den Fingern, wie viele Merkmale passen: 0, 1, 2 oder 3.', 'Bei 3 Fingern ist es Mobbing. Dann machst du einen großen Schritt nach vorn.', 'Kreuz danach in der Tabelle an, welche Merkmale passen.'])}
    <table class="probe"><thead><tr><th></th><th></th>${MERKMALE.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}<th style="color:#d4446c"><span class="e">❓</span>Mobbing?</th></tr></thead><tbody>
      ${PROBE.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td>${MERKMALE.map(() => '<td class="c"><i></i></td>').join('')}<td class="m"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Streit und blöde Witze können auch wehtun. Aber bei einem Streit können sich beide wehren. Bei Mobbing steht eine Person allein da, und es hört nicht auf. Darum braucht sie Hilfe von anderen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Das Knitter-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Kim ist eine Figur aus Papier. Kim gibt es nicht wirklich. Aber was Kim in dieser Woche passiert, passiert an vielen Schulen.</p>
    ${vorhersage('Wird Kim wieder ganz glatt, wenn sich am Ende alle entschuldigen?', ['ja, ganz glatt', 'ein bisschen', 'nein'])}
    ${aktion('karten', 'So geht das Experiment', ['Kim liegt glatt auf dem Tisch. Eure Lehrerin oder euer Lehrer liest vor, was Kim jeden Tag passiert.', 'Bei jedem Tag knickt eine andere Person Kim einmal fest zusammen.', 'Dann liest die Lehrperson fünf Entschuldigungen vor. Bei jeder streicht eine Person Kim wieder etwas glatt.', 'Schaut Kim genau an. Was seht ihr?'])}
    <div class="woche">${WOCHE.map(([d, e, t]) => `<div><b>${d}</b><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="kims"><div>${kimSvg(false)}<span>Kim am Montag</span></div><span class="pfeil">→</span><div>${kimSvg(true)}<span>Kim am Freitag</span></div></div>
    ${ankreuzen('Kim nach den Entschuldigungen:', ['ganz glatt', 'ein paar Falten', 'viele Falten'])}
    ${wissen('Eine Entschuldigung ist wichtig. Aber die Falten bleiben sichtbar. So ist es auch bei Mobbing: Es hinterlässt Spuren. Darum ist es so wichtig, <b>früh</b> Stopp zu sagen. Und: Kim ist nicht kaputt. Mit Hilfe kann es Kim wieder gut gehen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Standbilder: Wer macht was?', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Bei Mobbing sind fast nie nur zwei dabei. Fast alle in einer Gruppe haben eine Rolle, oft ohne es zu merken. Ihr baut Standbilder, wie ein Foto: Alle frieren in ihrer Haltung ein.</p>
    ${regel('Niemand spielt die Person, die gemobbt wird. Kim aus Papier sitzt auf einem Stuhl in der Mitte. Keine echten Namen, keine Beleidigungen, kein Anfassen.')}
    <div class="rollen5">${ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><span class="ok"><i></i> erkannt</span></div>`).join('')}</div>
    ${aktion('karten', 'So geht es', ['Ihr seid fünf in der Gruppe. Jede Person zieht verdeckt eine Rollenkarte. Auf der Karte steht, welche Haltung du einnimmst.', 'Zieht eine Szenen-Karte. Ihr habt eine Minute, um euer Standbild um Kim herum zu bauen.', '„Klappe!“: Ihr friert ein. Die Klasse rät: Wer hat welche Rolle? Woran erkennt ihr das?', 'Neue Rollenkarten, neue Szene. Jeder spielt einmal Helferin oder Helfer.'])}
    <div class="szenen">${SZENEN.map(([e, o, t]) => `<span><span class="e">${e}</span><span><b>${o}:</b> ${esc(t)}</span></span>`).join('')}</div>
    <div class="ankreuzen umbruch"><b>Was glaubst du: Welche Rolle haben in echt die meisten?</b>${ROLLEN.map(([, t]) => `<span><i></i> ${t}</span>`).join('')}</div>
    <table class="beob"><thead><tr><th style="text-align:left">Nach jedem Bild: Wer könnte am leichtesten etwas ändern?</th>${ROLLEN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Bild 1', 'Bild 2', 'Bild 3'].map((r) => `<tr><td>${r}</td>${ROLLEN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${wissen('Forscher in Finnland haben das untersucht (Salmivalli und andere, 1996). Nur wenige fangen an. Viel mehr feuern an oder schauen zu. Wer mobbt, will vor den anderen gut dastehen. Wenn keiner mehr mitlacht, fehlt das Publikum.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Rolle abschütteln', meta(['uhr', '10 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Nach einem Rollenspiel legt man die Rolle wieder ab, wie eine Jacke. Erst dann ist man wieder ganz man selbst.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen. Schüttelt die rechte Hand und zählt laut: 5, 4, 3, 2, 1. Dann die linke Hand, den rechten Fuß, den linken Fuß.', 'Noch einmal mit 4, 3, 2, 1, dann mit 3, 2, 1, immer schneller.', 'Streif die Rolle ab: mit den Händen von den Schultern über die Arme, als ob du Staub abwischst.', 'Sag laut deinen Namen und etwas Schönes, das du heute noch machst: „Ich bin Lea, und ich gehe heute ins Training.“'])}
      ${peep('g:u-lea', 62)}
    </div>
    ${teil('!', 'Kreis die drei Merkmale ein, die zu Mobbing gehören.')}
    ${kreisEin(['immer wieder', 'einmal', 'aus Versehen', 'mit Absicht', 'gleich stark', 'ungleich stark'])}
    ${teil('!', 'Welche Rolle möchtest du in echt haben, wenn du Mobbing siehst? Mal sie an.')}
    <div class="rollen5">${ROLLEN.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b></div>`).join('')}</div>
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich kenne die drei Merkmale von Mobbing.', 'Ich kann Mobbing von Streit und Spaß unterscheiden.', 'Ich kenne die Rollen in einer Gruppe.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Wer gemobbt wird, fühlt sich oft allein und schämt sich. Viele erzählen es niemandem. Dabei gilt: Es ist nie deine Schuld. Und Hilfe holen ist kein Petzen. In diesem Kapitel testest du, wie viel leichter es mit Hilfe geht. Du sammelst starke Sätze für Kim, übst Hilfe holen im Rollenspiel und machst deine Hilfe-Hand.', [
    ['2.1', 'Das Trage-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
    ['2.2', 'Der Mut-Stuhl', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['2.3', 'Das Hilfe-Gespräch', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['2.4', 'Meine Hilfe-Hand', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Was hilft, wenn ich gemobbt werde?', 'g:k1-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Das Trage-Experiment', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wie lange kannst du etwas Schweres halten? Allein und mit Hilfe? Probiert es aus.</p>
    ${vorhersage('Mit Hilfe halte ich …', ['gleich lang', 'etwas länger', 'viel länger'])}
    ${aktion('paar', 'So geht es', ['Person A streckt einen Arm zur Seite aus und hält zwei Bücher oder eine volle Wasserflasche.', 'Person B misst die Zeit, bis der Arm sinkt. Höchstens zwei Minuten.', 'Kurze Pause. Jetzt stützt B den Arm von A mit einer Hand unter dem Ellbogen. Wieder messen.', 'Dann tauscht ihr.'])}
    <div class="mass2">
      <span></span><span class="k">ich</span><span class="k">mein Partner</span>
      <span><span class="e">💪</span> <b>allein</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">🤝</span> <b>mit Hilfe</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
    </div>
    ${ankreuzen('Mit Hilfe war es für mich:', ['leichter', 'gleich', 'schwerer'])}
    ${wissen('Mobbing ist wie eine schwere Last. Allein trägt man sie nicht lange. Mit Hilfe geht es viel länger und leichter. Darum: Erzähl es jemandem. <b>Petzen</b> will jemandem schaden. <b>Hilfe holen</b> will jemanden schützen. Das ist ein großer Unterschied.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('g:k4-frage', 60), 'Komm, ich trage mit. Allein musst du das nicht schaffen.', 30)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Der Mut-Stuhl', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Auf einem Stuhl in der Mitte sitzt Kim aus Papier. Kim wird seit Wochen gemobbt und glaubt langsam: „Ich bin selbst schuld.“ Was würdest du Kim sagen?</p>
    ${aktion('klasse', 'So geht es', ['Alle sitzen im Kreis um den Stuhl.', 'Wer will, steht auf, geht zu Kim und sagt einen Satz, der Kim stärkt. Dann setzt sich die Person wieder.', 'Die anderen zeigen den Daumen hoch, wenn der Satz ihnen auch helfen würde.', 'Wer nichts sagen will, zeigt nur den Daumen. Das ist völlig okay.'])}
    ${teil('!', 'Starke Sätze für Kim. Kreuz die drei an, die dir am meisten helfen würden.')}
    ${tickliste(STARK, 2)}
    <div class="nicht"><span class="lab">Diese Sätze sind oft gut gemeint, aber sie helfen nicht. Sie machen alles schwerer:</span>${NICHT_HILFT.map((t) => `<span>„${esc(t)}“</span>`).join('')}</div>
    ${teil('!', 'Wie geht es Kim wohl? Kreis ein Gesicht ein.')}
    <div class="zwei">${['vor dem Mut-Stuhl', 'nach dem Mut-Stuhl'].map((t) => `<div class="box"><b style="color:var(--k)">${t}</b><div class="gesichter5">${['😢', '🙁', '😐', '🙂', '😀'].map((e) => `<span>${e}</span>`).join('')}</div></div>`).join('')}</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 78mm">
      ${wissen('Wer gemobbt wird, glaubt oft: Mit mir stimmt etwas nicht. Das stimmt nicht. Mobbing kann jeden treffen. Schuld haben nie die Betroffenen, sondern die, die mobben, und eine Gruppe, die es zulässt.')}
      ${sprecher(peep('f:k4-troesten', 46), 'Es ist nicht deine Schuld.', 22)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Das Hilfe-Gespräch', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Hilfe holen ist schwer, wenn man nicht weiß, was man sagen soll. Mit dem Hilfe-Satz in vier Teilen klappt es.</p>
    <div class="satz4">${HILFE_SATZ.map(([e, t, b], i) => `<div style="background:${['#2f7fbf', '#5a4fcf', '#e08a0b', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel zu dritt', ['A holt Hilfe. B spielt die Lehrerin, den Lehrer oder den SePAS. C beobachtet.', 'A zieht eine Situationskarte. Die Karte sagt, wer A in der Szene ist: eine erfundene Figur, nicht du.', 'A spricht B an und sagt alle vier Teile. B hört zu und fragt nach.', 'C kreuzt an, welche Teile A gesagt hat. Dann tauscht ihr, bis jeder jede Rolle hatte.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Für C: Hat A das gesagt?</th>${HILFE_SATZ.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => `<tr><td>${r}</td>${HILFE_SATZ.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${regel('Wenn eine Person nicht zuhört oder nicht hilft: Geh zur nächsten. Gib nicht auf, bis dir jemand hilft.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k3-mutig', 44), 'Haben Sie kurz Zeit? Es ist wichtig.', 22)}
      ${sprecher(peep('g:k4-hilfe', 48), 'Ja. Setz dich, ich höre dir zu.', 24)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Meine Hilfe-Hand', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Jeder Finger steht für eine Person oder Stelle, die dir helfen kann. Schreib in jeden Kreis einen Anfangsbuchstaben oder mal ein kleines Zeichen.</p>
    <div class="hand">${handSvg()}<div class="ideen"><span class="lab">Ideen</span>${HAND_IDEEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div></div>
    ${regel('Deine Hand ist nur für dich. Niemand muss sie sehen.')}
    ${aktion('herz', 'Freundlich zu mir', ['Leg eine Hand auf dein Herz oder auf deinen Bauch. Spür die Wärme.', 'Atme dreimal langsam ein und aus.', 'Sag in Gedanken zu dir, was du einer Freundin oder einem Freund sagen würdest: „Es ist nicht deine Schuld. Du bist nicht allein.“'])}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß: Es ist nie meine Schuld.', 'Ich kenne den Hilfe-Satz in vier Teilen.', 'Ich weiß, wen ich um Hilfe bitten kann.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Die meisten finden Mobbing nicht okay. Trotzdem schauen viele nur zu. Warum? In diesem Kapitel findet ihr in einer geheimen Abstimmung heraus, was eure Klasse wirklich denkt. Ihr probiert im Szenen-Theater aus, wie man sicher hilft, und wählt Klassenregeln gegen Mobbing.', [
    ['3.1', 'Die geheime Abstimmung', meta(['uhr', '25 Min'], ['klasse', 'Klasse'])],
    ['3.2', 'Szenen-Theater mit Pause-Taste', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.3', 'Unsere Regeln gegen Mobbing', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['3.4', 'Erst atmen, dann handeln', meta(['uhr', '8 Min'], ['allein', 'allein'])],
  ], 'Was kann ich tun, wenn ich Mobbing sehe?', 'g:k1-stopp'));

  s.push(seite(3, `
    ${ueb('3.1', 'Die geheime Abstimmung', meta(['uhr', '25 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Was denkt eure Klasse wirklich über Mobbing? Das findet ihr geheim heraus. Niemand sieht, was du schreibst.</p>
    <div class="ankreuzen">${feld('Heute sind wir in der Klasse:', 'Personen', 14)}</div>
    <table class="umfrage"><thead><tr><th></th><th></th><th>Deine Vorhersage: wie viele sagen Ja?</th><th>Ergebnis: so viele sagen Ja</th></tr></thead><tbody>
      ${UMFRAGE.map((t, i) => `<tr><td class="n">${i + 1}</td><td>„${esc(t)}“</td><td class="c"><i class="v"></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${aktion('karten', 'So geht es', ['Trag zuerst deine Vorhersage ein: Wie viele in der Klasse sagen bei jedem Satz Ja?', 'Jede Person bekommt drei Zettel. Schreib auf jeden Zettel die Nummer des Satzes und Ja oder Nein. Ohne Namen. Falten.', 'Alle werfen ihre Zettel in eine Box. Zwei Personen zählen laut aus.', 'Tragt das Ergebnis ein. Wo lagt ihr daneben?'])}
    ${wissen('Oft glaubt jeder: „Die anderen finden es lustig, nur ich nicht.“ Dabei denken die meisten so wie du. Wenn das alle wissen, trauen sich mehr, etwas zu tun. Ihr seid die Mehrheit.')}
    ${teil('!', 'Mini-Test: Alle oder du?')}
    <p>Eure Lehrerin oder euer Lehrer bittet zweimal um Hilfe: einmal <b>alle</b>, einmal <b>eine Person mit Namen</b>. Eine Person misst, bis jemand aufsteht.</p>
    <div class="ankreuzen">${feld('Alle gefragt:', 'Sekunden', 16)}${feld('Mit Namen gefragt:', 'Sekunden', 16)}</div>
    ${wissen('Je mehr Leute da sind, desto mehr denkt jeder: „Das macht schon ein anderer.“ Das heißt Zuschauer-Effekt (Darley und Latané, 1968). Darum: Wenn du Mobbing siehst, bist <b>du</b> gemeint. Und wenn du Hilfe brauchst, sprich eine Person direkt an.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k2-fluester', 36), 'Ich dachte, nur ich finde das nicht okay.', 18)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Szenen-Theater mit Pause-Taste', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Eine Gruppe spielt eine kurze Szene. Wenn die Lehrperson „Pause!“ ruft, frieren alle ein. Die Klasse überlegt: Was können die Zuschauer jetzt tun? Dann geht die Szene weiter, und die Zuschauer probieren es aus.</p>
    ${regel('Kim aus Papier ist die Person, die gemobbt wird. Die Rollen kommen von Karten. Gesagt wird nur der eine Satz auf der Szenen-Karte. Keine echten Namen, keine Beleidigungen.')}
    ${teil('!', 'Sechs sichere Wege. Kreuz an, was ihr ausprobiert habt.')}
    <div class="wege">${WEGE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span><span class="ok"><i></i> ausprobiert</span></div>`).join('')}</div>
    ${aktion('karten', 'So geht es', ['Gruppen zu fünft. Ihr zieht eine Szenen-Karte und verteilt die Rollen: eine Anführerin oder ein Anführer, zwei Anfeuerer, zwei Zuschauer.', 'Ihr spielt die Szene 30 Sekunden lang. „Pause!“: Alle frieren ein.', 'Die Klasse schlägt einen sicheren Weg vor. „Weiter!“: Die Zuschauer probieren ihn aus.', 'Danach: Rolle abschütteln. Die nächste Gruppe ist dran.'])}
    ${ankreuzen('Hat der sichere Weg die Szene verändert?', ['ja, stark', 'ein bisschen', 'nein'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 1fr">
      ${sprecher(peep('g:k4-nein', 42), 'Hört auf. Das ist nicht lustig.', 20)}
      ${sprecher(peep('g:k4-frage', 42), 'Kim, kommst du mit? Wir brauchen dich.', 20)}
    </div>
    ${wissen('Wenn jemand aus der Gruppe eingreift, hört Mobbing oft schnell auf. In mehr als der Hälfte der Fälle war es nach wenigen Sekunden vorbei (Hawkins, Pepler und Craig, 2001). Du musst kein Held sein. Schon nicht mitlachen ist ein Anfang.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Unsere Regeln gegen Mobbing', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Eine Klasse, die Regeln gegen Mobbing hat und sie ernst nimmt, schützt alle. Ihr wählt eure Regeln gemeinsam.</p>
    ${aktion('stern', 'Die Regel-Galerie', ['Acht Regel-Plakate hängen im Raum. Geht herum und lest sie.', 'Jede Person hat drei Klebepunkte oder macht drei Striche. Gib sie den Regeln, die dir am wichtigsten sind.', 'Zählt: Die vier Regeln mit den meisten Punkten kommen auf euer Klassenplakat.', 'Alle, die mitmachen wollen, unterschreiben.'])}
    ${teil('!', 'Mal bei deinen drei Regeln den Kreis aus.')}
    <div class="regeln">${REGELN.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${teil('!', 'Unsere vier Regeln. Kreis die Nummern ein.')}
    ${kreisEin(['1', '2', '3', '4', '5', '6', '7', '8'])}
    ${regel('Unsere Regeln gelten überall: in der Klasse, auf dem Schulhof, im Bus und im Klassenchat.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('g:k2-kopf', 52), 'In unserer Klasse lassen wir niemanden allein.', 24)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Erst atmen, dann handeln', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Wenn du Mobbing siehst, klopft das Herz. Viele erstarren und wissen nicht weiter. Mit einem kurzen Atem-Stopp kannst du wieder klar denken.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell dich hin. Füße fest auf den Boden, wie ein Baum mit Wurzeln.', 'Atme durch die Nase ein und zähl bis 4. Atme durch den Mund aus und zähl bis 6.', 'Mach das dreimal. Spür, wie du ruhiger wirst.', 'Denk an einen sicheren Weg: Was würdest du jetzt tun?'])}
      ${peep('g:k1-blase', 50)}
    </div>
    <div class="atemtakt"><div style="background:#fdf0d8;color:#a35f00"><b>einatmen durch die Nase</b><div class="z">${[1, 2, 3, 4].map((n) => `<span>${n}</span>`).join('')}</div></div><div style="background:#dcf2ec;color:#0b6b59"><b>ausatmen durch den Mund</b><div class="z">${[1, 2, 3, 4, 5, 6].map((n) => `<span>${n}</span>`).join('')}</div></div></div>
    ${ankreuzen('Nach dem Atmen fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Das traue ich mir zu, wenn ich Mobbing sehe. Kreuz ein oder zwei Dinge an.')}
    ${tickliste(WEGE.map(([e, t]) => [e, t]), 3)}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, dass die meisten in meiner Klasse gegen Mobbing sind.', 'Ich kenne sichere Wege zu helfen.', 'Ich kenne unsere Klassenregeln gegen Mobbing.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Mobbing hört nicht am Schultor auf. Im Netz geht es weiter: im Klassenchat, in Spielen, unter Fotos. Es geht schnell, viele sehen es, und es hört nicht auf, wenn man nach Hause kommt. In diesem Kapitel testet ihr, wie schnell sich ein Foto verbreitet, übt den Notfall-Plan und schreibt Gegenrede, die stärkt.', [
    ['4.1', 'Das Weiterleit-Spiel', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['4.2', 'Der Notfall-Plan', meta(['uhr', '35 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Die Gegenrede-Wand', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['4.4', 'Fünf Sinne, ein Atemzug', meta(['uhr', '8 Min'], ['allein', 'allein'])],
  ], 'Was tue ich, wenn es im Netz gemein wird?', 'n:k1-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Weiterleit-Spiel', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Ein Foto wird weitergeschickt. Wie schnell hat es die ganze Klasse? Und wie lange dauert es, es wieder zurückzuholen?</p>
    ${vorhersage('Bis alle es haben, dauert es …', ['über 1 Min.', 'etwa 30 Sek.', 'unter 15 Sek.'])}
    ${aktion('raum', 'Runde 1: Verbreiten', ['Alle sitzen. Eine Person bekommt die Foto-Karte und steht auf.', 'Sie „schickt“ das Foto: Sie tippt zwei Personen an der Schulter an, die noch sitzen.', 'Wer angetippt wurde, steht auf und tippt zwei weitere an. Eine Person misst die Zeit, bis alle stehen.'])}
    ${aktion('raum', 'Runde 2: Zurückholen', ['Jetzt soll das Foto gelöscht werden. Nur die erste Person darf löschen.', 'Sie geht allein zu jeder Person und tippt sie an. Erst dann darf diese sich setzen.', 'Messt die Zeit, bis alle wieder sitzen.'])}
    <div class="ankreuzen">${feld('Verbreiten:', 'Sekunden', 16)}${feld('Zurückholen:', 'Sekunden', 16)}</div>
    <div class="baum">${baumSvg()}</div>
    ${wissen('Im Netz geht es noch schneller: Ein Klick, und ein Foto ist bei Hunderten. Zurückholen kann man es kaum, denn jeder kann es speichern. Darum: Gemeine Fotos und Nachrichten nie weiterleiten. Wer weiterleitet oder liket, macht mit.')}
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Der Notfall-Plan', meta(['uhr', '35 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Was tust du, wenn du eine gemeine Nachricht bekommst, oder wenn eine Freundin oder ein Freund dir eine zeigt? Diese vier Schritte helfen.</p>
    <div class="notfall">${NOTFALL.map(([e, t, b], i) => `<div style="background:${['#d4446c', '#e08a0b', '#5a4fcf', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel zu zweit', ['A zieht eine Chat-Karte und zeigt sie B: „Schau mal, was ich bekommen habe.“ Die Karte ist erfunden.', 'B ist die Freundin oder der Freund und hilft: Ihr geht die vier Schritte zusammen durch. Zeigt jeden Schritt mit dem Handy aus Papier.', 'Schritt 4 spielt ihr ganz: A erzählt es der Lehrperson, B kommt mit.', 'Dann tauscht ihr. Jeder spielt mindestens zwei Karten.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Geschafft?</th>${NOTFALL.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Karte 1', 'Karte 2', 'Karte 3'].map((r) => `<tr><td>${r}</td>${NOTFALL.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${wissen('Erst sichern, dann blockieren. Sonst sind die Beweise vielleicht weg. Bei Drohungen sofort einer erwachsenen Person Bescheid sagen. Die BEE SECURE Helpline <b>8002 1234</b> hilft bei Problemen im Netz, kostenlos und anonym.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('n:k3-lesen', 44), 'Was soll ich jetzt machen?', 22)}
      ${sprecher(peep('n:k3-helfer', 46), 'Nicht antworten. Erst Screenshot. Dann gehen wir zusammen hin.', 24)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Die Gegenrede-Wand', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Kim hat ein Bild gepostet. Darunter stehen schon drei gemeine Kommentare. Was passiert, wenn die nächsten Kommentare stärken statt verletzen?</p>
    <div class="zwei-handy">
      <div class="handy"><div class="post"><span class="wer"><i></i>Kim</span><div class="bild">🎨</div><span>Mein erstes Bild aus dem Kunstkurs!</span></div>
        ${POST_GEMEIN.map((t, i) => `<div class="komm"><span class="wer">user${[17, 4, 22][i]}</span>${esc(t)}</div>`).join('')}<div class="komm gut">Dein Kommentar …</div></div>
      <div style="display:grid;gap:2.5mm">
        ${aktion('stift', 'So geht es', ['Das Plakat mit Kims Post hängt an der Wand.', 'Jede Person schreibt einen Kommentar auf einen Klebezettel, der Kim stärkt oder die anderen stoppt.', 'Klebt eure Zettel unter den Post. Lest sie dann laut vor.', 'Schaut euch den Post an: Wie wirkt er jetzt?'])}
        ${ankreuzen('Wie wirkt der Post jetzt?', ['besser', 'gleich', 'schlimmer'])}
      </div>
    </div>
    ${teil('!', 'Ideen für Gegenrede. Kreuz an, was du schreiben würdest.')}
    ${tickliste(GEGENREDE, 2)}
    ${wissen('Gemeine Kommentare wirken stärker, wenn niemand widerspricht. Jeder freundliche Kommentar zeigt Kim: Du bist nicht allein. Und auch ein Like ist eine Antwort: Ein Like unter einem gemeinen Kommentar macht mit.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k3-tippen', 48), 'Ich schreibe was Nettes drunter. Dauert drei Sekunden.', 22)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Fünf Sinne, ein Atemzug', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Eine gemeine Nachricht kann dich mitten im Alltag treffen. Diese Übung holt dich zurück ins Hier und Jetzt. Du kannst sie überall machen, niemand merkt es.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Leg das Handy weg, Bildschirm nach unten.', 'Zähl leise: 5 Dinge, die du siehst. 4 Dinge, die du spürst. 3 Geräusche, die du hörst. 2 Dinge, die du riechst.', 'Zum Schluss: ein langer, ruhiger Atemzug.'])}
      ${peep('n:k4-augen', 46)}
    </div>
    <div class="sinne">${SINNE.map(([z, e, t]) => `<div><span class="z">${z}</span><span class="e">${e}</span><span>${t}</span></div>`).join('')}</div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Das nehme ich mir für das Netz vor. Kreuz eins oder zwei an.')}
    ${tickliste([['🚫', 'nichts Gemeines weiterleiten'], ['👎', 'gemeine Posts nicht liken'], ['💚', 'Gegenrede schreiben'], ['📸', 'Beweise sichern'], ['🗣️', 'einer erwachsenen Person zeigen'], ['💬', 'privat fragen: „Alles okay?“']], 3)}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, wie schnell sich etwas im Netz verbreitet.', 'Ich kenne die vier Schritte des Notfall-Plans.', 'Ich kann Gegenrede schreiben, die stärkt.'])}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Wenn du Hilfe brauchst</h2></div>
    <p class="lead">Wenn du gemobbt wirst oder siehst, dass jemand gemobbt wird: Du musst das nicht allein lösen. Hier bekommst du Hilfe. Erzähl es, bis dir jemand hilft.</p>
    <div class="hilfeseite">${HILFE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}${b === 'Raum:' ? ' <span class="l"></span>' : ''}</span></span></div>`).join('')}</div>
    <div class="nie">Es ist nie deine Schuld.<span>Mobbing kann jeden treffen. Schuld haben die, die mobben. Hilfe holen ist mutig und kein Petzen.</span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('g:k4-hilfe', 62)}${peep('g:k3-mutig', 58)}${peep('f:k4-zuhoeren', 60)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // S. 1: Kim zum Ausschneiden
  b.push(`<section class="pm"><h1 style="margin-top:2mm">Kim aus Papier</h1><p class="hinweis">Übung 1.2, 1.3, 2.2, 3.2 · mehrfach drucken: eine Kim zum Knicken (1.2), eine Kim je Gruppe für Standbilder und Szenen-Theater, eine für den Mut-Stuhl · ausschneiden</p>
    <div style="flex:1;display:grid;place-items:center;min-height:0"><div style="height:236mm">${kimSvg(false, '#fff').replace('<svg ', '<svg style="height:100%;width:auto" ')}</div></div>
    <p class="hinweis">Kim ist eine erfundene Figur. Kim spielt immer die Person, die gemobbt wird, damit niemand aus der Klasse diese Rolle spielen muss.</p></section>`);
  // S. 2: Rollenkarten (je zweimal) · S. 3: Szenen und Situationen
  const rolle = ([e, w, s2], i) => karte('Rolle', vi[0], vi[1], 'Übung 1.3', { e, w, s: ROLLEN_HALTUNG[i] });
  b.push(raster('Rollenkarten', 'Übung 1.3 und 3.2 · für zwei Gruppen', [...ROLLEN.map(rolle), ...ROLLEN.map(rolle), leerkarte('Rolle', vi[0], vi[1], 'Regie: ruft „Klappe!“'), leerkarte('Rolle', vi[0], vi[1], 'Regie: ruft „Klappe!“')]));
  b.push(raster('Szenen und Situationen', 'Übung 1.3, 3.2 und 2.3', [...SZENEN.map(([e, o, t, z]) => karte('Szene', or[0], or[1], 'Übung 1.3 · 3.2', { e, w: o, s: t + ' Einziger Satz: „' + z + '“' })), ...HILFE_KARTEN.map(([e, w, t]) => karte('Hilfe-Gespräch', gr[0], gr[1], 'Übung 2.3', { e, w, s: t }))]));
  // S. 4–7: Regel-Plakate, zwei pro Seite
  for (let i = 0; i < REGELN.length; i += 2) {
    b.push(`<section class="pm" style="padding:0;gap:0">${REGELN.slice(i, i + 2).map(([e, t], j) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6mm;text-align:center;padding:12mm 18mm;${j === 0 ? 'border-bottom:0.4mm dashed #8f9a94' : ''}"><span style="font:700 16pt Bricolage;color:#e08a0b">Regel ${i + j + 1}</span><span class="e" style="font-family:'Noto Color Emoji';font-size:54pt;line-height:1">${e}</span><h1 style="font-size:28pt;line-height:1.15">${esc(t)}</h1><div style="width:120mm;height:22mm;border:0.6mm dashed #f6d39a;border-radius:4mm;display:grid;place-items:center;color:#a35f00;font-size:10pt">Klebepunkte</div></div>`).join('')}</section>`);
  }
  // S. 8: Klassenplakat
  b.push(`<section class="pm"><h1 style="color:#e08a0b;font-size:32pt;margin-top:6mm">Unsere Klasse gegen Mobbing</h1><p class="hinweis">Übung 3.3 · auf A3 vergrößern · die vier Regeln mit den meisten Punkten eintragen, dann unterschreibt, wer mitmachen will</p>
    <div style="display:grid;gap:4mm;margin-top:4mm">${[1, 2, 3, 4].map((n) => `<div style="display:grid;grid-template-columns:14mm 1fr;align-items:end;gap:3mm;font:700 20pt Bricolage;color:#e08a0b"><span>${n}</span><span style="border-bottom:0.5mm solid #c9d0da;height:15mm"></span></div>`).join('')}</div>
    <div style="flex:1;border:0.6mm dashed #f6d39a;border-radius:6mm;display:grid;place-items:center;color:#5b6474;font-size:12pt;margin-top:4mm">Unsere Unterschriften</div></section>`);
  // S. 9: Chat-Karten und Notfall-Schritte
  b.push(raster('Chat-Karten und Notfall-Plan', 'Übung 4.2 · ein Satz pro Paar', [...CHATS.map(([wer, t, z]) => karte('Chat', ro[0], ro[1], 'Übung 4.2', { e: '📱', w: t, s: wer + ' · ' + z }, 'text')), ...NOTFALL.map(([e, w, s2], i) => karte('Schritt ' + (i + 1), gr[0], gr[1], 'Übung 4.2', { e, w, s: s2 })), leerkarte('Chat', ro[0], ro[1], 'eigene Chat-Karte'), leerkarte('Chat', ro[0], ro[1], 'eigene Chat-Karte')]));
  // S. 10: Gegenrede-Plakat
  b.push(`<section class="pm" style="--k:#d4446c;--kz:#fbe3ea;--km:#f2b3c5"><h1 style="color:#d4446c">Kims Post</h1><p class="hinweis">Übung 4.3 · auf A3 vergrößern und an die Wand hängen · darunter ist Platz für die Klebezettel mit Gegenrede</p>
    <div style="display:grid;grid-template-columns:110mm;justify-content:center"><div class="handy" style="border-width:1.6mm;padding:8mm 5mm 6mm"><div class="post"><span class="wer" style="font-size:14pt"><i style="width:10mm;height:10mm"></i>Kim</span><div class="bild" style="height:60mm;font-size:60pt">🎨</div><span style="font-size:15pt">Mein erstes Bild aus dem Kunstkurs!</span></div>
      ${POST_GEMEIN.map((t, i) => `<div class="komm" style="font-size:14pt"><span class="wer" style="font-size:11pt">user${[17, 4, 22][i]}</span>${esc(t)}</div>`).join('')}</div></div>
    <div style="flex:1;border:0.6mm dashed #0e8a73;border-radius:6mm;display:grid;place-items:center;color:#0b6b59;font:700 14pt Bricolage">Hier kommen eure Kommentare hin 💚</div></section>`);
  // S. 11: Hilfe-Kärtchen für jede Schülerin und jeden Schüler
  const kaertchen = `<div style="border:0.3mm dashed #8f9a94;padding:4mm 5mm;display:grid;gap:1.2mm;align-content:center;font-size:9.5pt"><b style="font:700 12pt Bricolage;color:#d4446c">Hilfe bei Mobbing</b>${HILFE.map(([e, t]) => `<span><span style="font-family:'Noto Color Emoji'">${e}</span> ${esc(t)}</span>`).join('')}<b style="font-size:9.5pt;color:#1f2b4d">Es ist nie deine Schuld.</b></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Hilfe-Kärtchen</b><span>Ende von Kapitel 2 · für jede Schülerin und jeden Schüler · ausschneiden, ins Etui oder in die Hülle vom Handy</span></div><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr">${kaertchen.repeat(10)}</div></section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('mobbing', 'nach dem Szenen-Theater (Übung 3.2): warum viele nicht eingreifen'), vid('solidaritaet', 'zu Kapitel 3: wie viel Hilfsbereitschaft in Menschen steckt')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #10 · für Lehrpersonen</div><h1>Mobbing · vier Doppelstunden</h1>
    <p>Die Schüler lernen, Mobbing von Streit und Spaß zu unterscheiden, erleben die Rollen in einer Gruppe, üben, wie man Hilfe holt, probieren sichere Wege zu helfen aus, wählen Klassenregeln gegen Mobbing und üben den Notfall-Plan für das Netz. Die Stunde in der Klasse ist das Erleben in der Gruppe. Die Online-Kapitel KP10-1 bis KP10-4 vertiefen danach allein, mit anderen Beispielen.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was ist Mobbing?</b><br>Drei-Finger-Probe · Knitter-Experiment mit Kim aus Papier · Standbilder mit Rollenkarten · Rolle abschütteln</div>
    <div ${kap(2)}><b>2 · Wenn es mich trifft</b><br>Trage-Experiment · Mut-Stuhl · Hilfe-Gespräch zu dritt mit dem Hilfe-Satz · Hilfe-Hand · Freundlich zu mir</div>
    <div ${kap(3)}><b>3 · Hinschauen und handeln</b><br>Geheime Abstimmung · Mini-Test „Alle oder du?“ · Szenen-Theater mit Pause-Taste · Regel-Galerie · Erst atmen, dann handeln</div>
    <div ${kap(4)}><b>4 · Mobbing im Netz</b><br>Weiterleit-Spiel · Notfall-Plan zu zweit · Gegenrede-Wand · Fünf Sinne, ein Atemzug · Hilfe-Seite</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> Mobbing ist in fast jeder Klasse ein Thema, oft unsichtbar. Rechnen Sie damit, dass Betroffene, Mitläufer und auch Schüler, die mobben, im Raum sitzen.
    <ul><li><b>Keine echten Fälle, keine Namen.</b> Sagen Sie das zu Beginn jeder Stunde. Wer einen echten Namen nennt, wird ruhig gestoppt: „Wir reden heute nicht über echte Personen. Komm danach zu mir.“</li>
    <li><b>Niemand spielt die Person, die gemobbt wird.</b> Diese Rolle übernimmt immer Kim aus Papier (Kartenbogen S. 1). Alle anderen Rollen kommen von Karten. Nach jedem Rollenspiel wird die Rolle abgeschüttelt.</li>
    <li><b>Niemand muss etwas erzählen.</b> Jede Übung hat einen stillen Weg (Daumen zeigen, beobachten). Wer aussteigen möchte, darf beobachten.</li>
    <li><b>Wenn in Ihrer Klasse gerade gemobbt wird:</b> Sprechen Sie vorher mit dem SePAS und der Klassenleitung. Das Heft ist Vorbeugung, keine Intervention. Ein laufender Fall wird nie in der Klasse besprochen, sondern nach dem Schutzkonzept Ihrer Schule bearbeitet (z. B. mit dem No Blame Approach nach Maines und Robinson oder einem anderen Verfahren, das Ihre Schule nutzt).</li>
    <li><b>Verhalten ablehnen, nicht Personen.</b> Sprechen Sie von „Schülern, die mobben“, nicht von „Tätern“, und vermeiden Sie das Wort „Opfer“: Es ist unter Jugendlichen ein Schimpfwort. Im Heft heißt es „die Person, die gemobbt wird“ oder „Betroffene“.</li>
    <li><b>Sorgen-Briefkasten.</b> Am Ende jeder Stunde werfen alle einen Zettel in eine Box, leer oder mit einer Nachricht. So fällt niemand auf, der etwas mitteilen möchte. Lesen Sie die Zettel noch am selben Tag.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was ist Mobbing? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler kennen die drei Merkmale von Mobbing (wiederholt, absichtlich, ungleiche Kräfte) und unterscheiden Mobbing von Streit und Spaß. Sie erleben in Standbildern, dass fast alle in einer Gruppe eine Rolle haben und dass die Zuschauer viel ändern können.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Kim aus Papier (Kartenbogen S. 1), mehrfach gedruckt: eine zum Knicken, eine je Gruppe für die Standbilder</li><li>Rollenkarten (S. 2, ein Bogen reicht für zwei Gruppen) und Szenen-Karten (S. 3); ein Stuhl pro Gruppe</li><li>Box und Zettel für den Sorgen-Briefkasten</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2. Die Schutzregeln an die Tafel: keine echten Namen, niemand muss etwas erzählen, wer will, darf beobachten. ${sag('Heute reden wir über Mobbing, aber nie über echte Personen aus unserer Schule.')}`, 'Heft S. 2, Tafel'],
    ['5–25', `<b>1.1 Drei-Finger-Probe.</b> Die drei Merkmale kurz erklären, dann die acht Situationen vorlesen. Alle zeigen gleichzeitig Finger; bei drei Fingern einen Schritt nach vorn. Danach ankreuzen. Lösung: Mobbing sind 2, 4, 6 und 8. Situation 1 ist ein Versehen, 3 ein Streit unter Gleichstarken, 5 eine einmalige Gemeinheit, 7 Spaß, über den beide lachen. ${sag('Drei Finger, drei Merkmale: immer wieder, mit Absicht, ungleich stark.')}`, 'Heft S. 3'],
    ['25–45', `<b>1.2 Knitter-Experiment.</b> Erst die Vorhersage ankreuzen lassen. Dann lesen Sie die fünf Tage vor (Heft S. 4); bei jedem Tag knickt eine andere Person Kim fest. Danach die fünf Entschuldigungen vorlesen: „${ENTSCHULDIGUNGEN.join('“ · „')}“. Bei jeder streicht jemand Kim glatt. Kim hochhalten. ${sag('Kim ist nicht kaputt. Aber die Falten sieht man. Darum ist es so wichtig, früh Stopp zu sagen.')}`, 'Kim zum Knicken, Heft S. 4'],
    ['45–85', `<b>1.3 Standbilder.</b> Gruppen zu fünft, Kim auf einem Stuhl. Jede Person zieht verdeckt eine Rollenkarte (Haltung steht darauf), die Gruppe zieht eine Szene, eine Minute Aufbau, dann „Klappe!“. Die Klasse rät die Rollen; die Gruppe löst auf. Drei bis vier Durchgänge, Karten neu ziehen. Nach jedem Bild fragen: „Wer in diesem Bild könnte am leichtesten etwas ändern?“ ${sag('Nur wenige fangen an. Viele schauen zu. Die Zuschauer haben die meiste Macht, etwas zu ändern.')}`, 'Rollen- und Szenen-Karten, Kim, Heft S. 5'],
    ['85–92', `<b>1.4 Rolle abschütteln.</b> Sie zählen laut vor (5-4-3-2-1 je Hand und Fuß, dann 4-3-2-1 und 3-2-1). Jede Person sagt ihren Namen und etwas Schönes. Danach Merkmale einkreisen und die Wunsch-Rolle anmalen.`, 'Heft S. 6'],
    ['92–100', `<b>Kapitel-Check und Hilfe-Wege.</b> Die Hilfe-Leiste vorlesen und sagen, wo der SePAS sitzt. Sorgen-Briefkasten: Alle werfen einen Zettel ein.`, 'Heft S. 6, Box'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> In den Standbildern spielt niemand die Person, die gemobbt wird. Achten Sie darauf, dass die Anführer-Rolle wechselt und nicht immer an dieselben Schüler geht. Keine Beleidigungen, kein Anfassen. Lachen beim Spielen ist normal; wenn es kippt, „Klappe!“ rufen und neu aufbauen. Beim Knitter-Experiment die hoffnungsvolle Botschaft betonen: Spuren bleiben, aber mit Hilfe kann es wieder gut werden. Betroffene sollen nicht den Eindruck bekommen, sie seien „für immer kaputt“.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Bei der Drei-Finger-Probe nur fünf Situationen (1, 2, 3, 6, 7). Bei den Standbildern zwei Durchgänge.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Definition nach Dan Olweus (1993, „Bullying at school“): wiederholte, absichtliche negative Handlungen über längere Zeit, bei einem Ungleichgewicht der Kräfte. · Teilnehmerrollen nach Salmivalli, Lagerspetz, Björkqvist, Österman und Kaukiainen (1996): Täter, Assistenten, Verstärker, Außenstehende, Verteidiger, Betroffene. Die meisten Schüler einer Klasse ließen sich einer Rolle zuordnen; Verstärker und Außenstehende waren häufiger als Täter. Im Heft heißen die Rollen Anführer/in, Mitmacher/in, Anfeuerer/in, Zuschauer/in, Helfer/in. · Standbild und Entrollen: Methoden der Theaterpädagogik. · Das Knitter-Experiment ist eine verbreitete Unterrichtsidee, keine Studie.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Wenn es mich trifft <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler wissen, dass Mobbing nie die Schuld der Betroffenen ist, unterscheiden Petzen und Hilfe holen, üben den Hilfe-Satz in vier Teilen im Rollenspiel und kennen ihre Ansprechpersonen.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Pro Paar zwei Bücher oder eine volle Wasserflasche; eine Uhr mit Sekundenzeiger</li><li>Kim aus Papier auf einem Stuhl in der Mitte</li><li>Situationskarten Hilfe-Gespräch (Kartenbogen S. 3), ein Satz pro Dreiergruppe</li><li>Hilfe-Kärtchen (S. 11), eines pro Schüler; Name und Raum des SePAS</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7. Die Schutzregeln kurz wiederholen.`, 'Heft S. 7'],
    ['3–18', `<b>2.1 Trage-Experiment.</b> Vorhersage, dann Paare: allein halten (höchstens zwei Minuten), Pause, mit Stütze unter dem Ellbogen. Zahlen eintragen, kurz vergleichen. ${sag('Allein trägt man eine Last nicht lange. Mit Hilfe geht es viel länger. Hilfe holen ist kein Petzen.')}`, 'Bücher, Uhr, Heft S. 8'],
    ['18–38', `<b>2.2 Mut-Stuhl.</b> Stuhlkreis, Kim in der Mitte. Sie lesen Kims Lage vor (Heft S. 9). Freiwillige gehen zu Kim und sagen einen stärkenden Satz; die anderen zeigen Daumen. Danach ankreuzen und die Sätze besprechen, die nicht helfen. ${sag('Es ist nie die Schuld der Person, die gemobbt wird.')}`, 'Kim, Stuhl, Heft S. 9'],
    ['38–75', `<b>2.3 Hilfe-Gespräch.</b> Sie spielen es zuerst mit einer freiwilligen Person vor (Sie sind die Lehrperson, die zuhört). Dann Dreiergruppen, drei Runden zu je etwa zehn Minuten, Rollen tauschen. Sie gehen herum und spielen bei Bedarf die Lehrperson. Zum Schluss: „Was hat es leichter gemacht?“ ${sag('Wenn eine Person nicht hilft: Geh zur nächsten. Gib nicht auf.')}`, 'Situationskarten, Heft S. 10'],
    ['75–90', `<b>2.4 Hilfe-Hand.</b> Allein; nennen Sie konkret, wer an Ihrer Schule hilft (Name und Raum des SePAS, Sprechzeiten). Dann die Übung „Freundlich zu mir“ anleiten, langsam, mit Pausen.`, 'Heft S. 11'],
    ['90–100', `<b>Kapitel-Check.</b> Hilfe-Kärtchen austeilen. Sorgen-Briefkasten.`, 'Hilfe-Kärtchen, Box'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Im Hilfe-Gespräch spielt A eine erfundene Figur von der Karte, nicht sich selbst. Wenn jemand doch von sich erzählt: ruhig zuhören, nicht in der Gruppe vertiefen, nach der Stunde allein ansprechen und den SePAS einbeziehen. Nehmen Sie jede Meldung ernst, auch wenn sie klein klingt, und sagen Sie nichts zu, was Sie nicht halten können (z. B. „Ich erzähle es niemandem“). Beim Trage-Experiment auf Schultern und Rücken achten: Wer Schmerzen hat, misst nur.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Beim Mut-Stuhl nur fünf Sätze sammeln. Im Hilfe-Gespräch zwei Runden; die Hilfe-Hand zu Hause machen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Viele Betroffene erzählen niemandem davon, aus Scham, aus Angst, dass es schlimmer wird, oder weil sie glauben, selbst schuld zu sein. Betroffene, die die Schuld bei sich selbst suchen, leiden stärker (Graham und Juvonen 1998). Darum ist „Es ist nie deine Schuld“ der wichtigste Satz dieses Kapitels. · Hilfe-Hand: aus dem Präventionsprogramm Protective Behaviours. · „Freundlich zu mir“: Übung zum Selbstmitgefühl nach Kristin Neff. · Das Trage-Experiment ist ein Bild, keine Studie.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Hinschauen und handeln <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erfahren, dass die meisten in ihrer Klasse Mobbing ablehnen, verstehen den Zuschauer-Effekt, probieren sichere Wege zu helfen im Spiel aus und geben sich Klassenregeln gegen Mobbing.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>Pro Schüler drei kleine Zettel; eine Box; eine Stoppuhr</li><li>Rollen- und Szenen-Karten (Kartenbogen S. 2–3), Kim aus Papier, ein Stuhl</li><li>Regel-Plakate (S. 4–7) an acht Stellen im Raum, drei Klebepunkte pro Schüler, Klassenplakat (S. 8, auf A3)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–20', `<b>3.1 Geheime Abstimmung.</b> Erst die Vorhersagen eintragen lassen. Dann drei Zettel pro Person (Nummer des Satzes und Ja oder Nein), gefaltet in die Box. Zwei Schüler zählen laut aus, Sie schreiben an die Tafel. ${sag('Ihr seid die Mehrheit. Die meisten hier finden Mobbing nicht okay und würden gern helfen.')}`, 'Zettel, Box, Heft S. 13'],
    ['20–28', `<b>Mini-Test „Alle oder du?“</b> Bitten Sie zuerst die ganze Klasse beiläufig um etwas (z. B. „Kann mir jemand die Kreide holen?“), dann eine Person mit Namen. Ein Schüler stoppt die Zeit bis zum Aufstehen. Dann den Zuschauer-Effekt erklären. ${sag('Wenn du Mobbing siehst, bist du gemeint, nicht „irgendwer“.')}`, 'Stoppuhr, Heft S. 13'],
    ['28–68', `<b>3.2 Szenen-Theater.</b> Die sechs sicheren Wege kurz durchgehen. Eine Gruppe spielt eine Szene vor der Klasse (Kim auf dem Stuhl, Rollen per Karte: Anführer, zwei Anfeuerer, zwei Zuschauer). Nach etwa 30 Sekunden „Pause!“. Die Klasse schlägt einen sicheren Weg vor, „Weiter!“, die Zuschauer probieren ihn aus. Kurz besprechen: Was hat sich verändert? Dann Rolle abschütteln, nächste Gruppe. Vier bis fünf Szenen.`, 'Karten, Kim, Heft S. 14'],
    ['68–88', `<b>3.3 Regel-Galerie.</b> Rundgang mit drei Klebepunkten. Die vier Regeln mit den meisten Punkten kommen auf das Klassenplakat; wer will, unterschreibt. Das Plakat hängt danach sichtbar im Raum.`, 'Regel-Plakate, Punkte, Klassenplakat, Heft S. 15'],
    ['88–100', `<b>3.4 Erst atmen, dann handeln.</b> Sie leiten die Atmung an (4 ein, 6 aus, dreimal). Danach ankreuzen, Kapitel-Check, Sorgen-Briefkasten.`, 'Heft S. 16, Box'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Fällt die Abstimmung anders aus als erhofft, nicht schönreden: „Dann ist das ein guter Grund, heute Regeln zu machen.“ Im Szenen-Theater sprechen die Spieler nur den einen Satz auf der Szenen-Karte, keine Beleidigungen. Sie sind die Spielleitung und dürfen jederzeit „Pause!“ rufen. Sichere Wege haben Vorrang vor Heldentaten: Niemand soll sich in Gefahr bringen. Gewalt als „Hilfe“ (sich prügeln) klar ablehnen.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Den Mini-Test weglassen und den Zuschauer-Effekt nur erzählen. Beim Szenen-Theater drei Szenen. Die Regeln mit Handzeichen statt Klebepunkten wählen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Auf dem Schulhof waren bei rund 85 % der beobachteten Mobbing-Situationen Gleichaltrige dabei (Craig und Pepler 1997). Sie griffen selten ein; wenn doch, hörte das Mobbing in mehr als der Hälfte der Fälle schnell auf, oft innerhalb weniger Sekunden (Hawkins, Pepler und Craig 2001). · Die meisten Schüler lehnen Mobbing ab, unterschätzen aber, wie viele andere das auch tun; darauf setzt der Ansatz der sozialen Normen (z. B. Perkins, Craig und Perkins 2011). Programme wie KiVa (Salmivalli, Finnland) setzen bei den Zuschauern an (Überblick: Salmivalli 2010). · Zuschauer-Effekt und Verantwortungsdiffusion: Darley und Latané (1968). · Klassenregeln: angelehnt an die vier Regeln des Olweus-Programms (nicht mobben, Betroffenen helfen, alle einbeziehen, Erwachsenen Bescheid sagen). · Szenen-Theater mit Pause-Taste: vereinfachtes Forumtheater nach Augusto Boal.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Mobbing im Netz <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, wie schnell sich Inhalte verbreiten und wie schwer sie zurückzuholen sind, üben den Notfall-Plan (nicht antworten, sichern, melden und blockieren, erzählen) und schreiben Gegenrede, die stärkt.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22</li><li>Eine Karte als „Foto“ (z. B. ein gemaltes Smiley); Stoppuhr</li><li>Chat-Karten und Schritt-Karten (Kartenbogen S. 9), ein Satz pro Paar; ein „Handy aus Papier“ (gefaltetes Blatt) pro Paar</li><li>Kims Post (S. 10, auf A3) an der Wand, Klebezettel</li><li>Wenn möglich: ein Beamer, um in einer gängigen App zu zeigen, wo man meldet und blockiert</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–23', `<b>4.1 Weiterleit-Spiel.</b> Vorhersage. Runde 1: Eine Person beginnt, jede tippt zwei Sitzende an; Zeit bis alle stehen. Runde 2: Nur die erste Person darf „löschen“ und muss jede einzeln antippen; Zeit bis alle sitzen. Vergleichen, Baum auf S. 18 zeigen. ${sag('Verbreiten geht in Sekunden. Zurückholen dauert lange, und im Netz klappt es oft gar nicht.')}`, 'Foto-Karte, Stoppuhr, Heft S. 18'],
    ['23–58', `<b>4.2 Notfall-Plan.</b> Die vier Schritte erklären; wenn möglich am Beamer zeigen, wo man in einer App meldet, blockiert und einen Screenshot macht. Dann Paare mit Chat-Karten: A zeigt, B hilft, beide gehen die Schritte durch; Schritt 4 wird mit Ihnen oder einer anderen Gruppe als Lehrperson gespielt. ${sag('Erst sichern, dann blockieren. Sonst sind die Beweise weg.')}`, 'Chat-Karten, Heft S. 19'],
    ['58–83', `<b>4.3 Gegenrede-Wand.</b> Kims Post hängt an der Wand. Jede Person schreibt einen stärkenden Kommentar auf einen Klebezettel und klebt ihn darunter. Einige vorlesen. Gespräch: Wie wirkt der Post jetzt? Was bedeutet ein Like unter einem gemeinen Kommentar? ${sag('Ein Like unter einem gemeinen Kommentar ist auch eine Antwort.')}`, 'Plakat, Klebezettel, Heft S. 20'],
    ['83–91', `<b>4.4 Fünf Sinne, ein Atemzug.</b> Sie leiten langsam an, mit Pausen zwischen den Sinnen.`, 'Heft S. 21'],
    ['91–100', `<b>Kapitel-Check und Hilfe-Seite.</b> Die Hilfe-Seite (S. 22) gemeinsam lesen; Raum des SePAS eintragen. Sorgen-Briefkasten.`, 'Heft S. 21–22, Box'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Die Chat-Karten sind erfunden. Niemand zeigt echte Nachrichten oder Fotos aus dem eigenen Handy. Bei der Gegenrede-Wand lesen Sie die Zettel kurz, bevor sie hängen. Weisen Sie darauf hin, dass Drohungen und das Verbreiten von Fotos ohne Erlaubnis strafbar sein können; bei Drohungen, Erpressung oder Nacktbildern gilt sofort das Schutzkonzept der Schule (SePAS, Direktion, gegebenenfalls Polizei). Die Schritte zum Melden ändern sich je nach App; zeigen Sie lieber das Prinzip als jede App.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Beim Weiterleit-Spiel nur Runde 1. Beim Notfall-Plan je Paar eine Karte. Die Gegenrede-Wand mit fünf Zetteln, die Sie vorlesen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Cybermobbing hängt eng mit Mobbing in der Schule zusammen; oft sind dieselben Schüler beteiligt (Überblick: Kowalski und andere 2014). Es unterscheidet sich vor allem darin, dass es rund um die Uhr weitergeht, ein großes Publikum hat und gespeichert bleibt. · In Luxemburg berät die BEE SECURE Helpline (8002 1234) kostenlos und anonym bei Problemen im Netz; das Kanner-Jugendtelefon ist unter 116 111 erreichbar. · Gegenrede: Widerspruch und Unterstützung für Betroffene zeigen, dass die Gruppe nicht mitmacht. · Fünf Sinne: eine einfache Übung, um bei Stress wieder im Hier und Jetzt anzukommen.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-10-Mobbing-Heft', 'Kompass #10 Mobbing · Heft', HEFT_CSS + MOB_CSS, heft()],
  ['Kompass-10-Mobbing-Karten', 'Kompass #10 Mobbing · Karten', KARTEN_CSS + MOB_CSS, karten()],
  ['Kompass-10-Mobbing-Lehrer', 'Kompass #10 Mobbing · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #10 · Mobbing · für Lehrpersonen')],
]);
