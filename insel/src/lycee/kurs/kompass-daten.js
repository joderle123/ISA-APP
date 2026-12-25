// Annexe Junglinster – Inhalte der Kompass-Vertiefungen (je Kapitel ein Spiel, siehe kompass.js).
// Grundlage sind die Kompass-Hefte #00–#08 (isa-app/tools/kompass). Das Spiel wiederholt das Kapitel nicht, es vertieft es:
// eigenes Experiment, andere Fälle, ein Blatt zum Mitnehmen. Alle Personen und Beispiele sind erfunden.

import KP00 from './kp00.js';
import KP01 from './kp01.js';
import KP02 from './kp02.js';
import KP03 from './kp03.js';
import KP04 from './kp04.js';
import KP05 from './kp05.js';
import KP06 from './kp06.js';
import KP07 from './kp07.js';
import KP08 from './kp08.js';
import KP09 from './kp09.js';
import KP10 from './kp10.js';
import KP11 from './kp11.js';
import KP12 from './kp12.js';
import KP13 from './kp13.js';
import KP14 from './kp14.js';
import KP15 from './kp15.js';
import { ZWICK } from './zwick-daten.js';

// Alle Kapitel (für die Übersicht im 🎟-Fenster). Gebaut ist, was in KOMPASS steht.
export const KOMPASS_HEFTE = [
  ['00', 'Neu hier', ['Wer ist hier?', 'Wie wollen wir sein?', 'Wer hilft mir?', 'Wir als Klasse']],
  ['01', 'Ich', ['Wer bin ich?', 'Was brauche ich?', 'Was kann ich?', 'Was ist mir wichtig?']],
  ['02', 'Gefühle', ['Was fühle ich?', 'Wo spüre ich es?', 'Was mache ich damit?', 'Wie geht es den anderen?']],
  ['03', 'Druck', ['Was stresst mich?', 'Was passiert bei Stress?', 'Plan statt Panik', 'Prüfung? Ich bin bereit']],
  ['04', 'Gedanken', ['Was denke ich?', 'Gedanke, Gefühl, Handlung', 'Gedanken prüfen', 'Mein innerer Trainer']],
  ['05', 'Grenzen', ['Meine Grenzen spüren', 'Nein sagen', 'Gruppendruck', 'Grenzen der anderen']],
  ['06', 'Ärger', ['Wut verstehen', 'Stopp, bevor es knallt', 'Streit lösen', 'Wieder gut machen']],
  ['07', 'Netz', ['Ich im Netz', 'Echt oder fake?', 'Miteinander im Netz', 'Sicher unterwegs']],
  ['08', 'Akku', ['Schlaf', 'Bewegen und essen', 'Pausen und Handy', 'Kraft tanken']],
  // Erweiterung (Auftrag 5.12.2026): alle Themen im Kompass
  ['09', 'Freundschaft', ['Was ist ein guter Freund?', 'Freunde finden', 'Wenn es kriselt', 'Freundschaft oder Druck?']],
  ['10', 'Mobbing', ['Was ist Mobbing?', 'Wenn es mich trifft', 'Hinschauen und handeln', 'Mobbing im Netz']],
  ['11', 'Selbstwert', ['Was mag ich an mir?', 'Mut im Alltag', 'Fehler machen dürfen', 'Ich und die Bilder im Netz']],
  ['12', 'Fokus', ['Was lenkt mich ab?', 'Eins nach dem anderen', 'Dranbleiben', 'Mein Lernplatz']],
  ['13', 'Respekt', ['Alle anders', 'Vorurteile erkennen', 'Mich hineinversetzen', 'Respektvoll reden']],
  ['14', 'Risiko', ['Mutprobe oder Risiko?', 'Rauchen, Vapen, Alkohol', 'Gaming und Glücksspiel', 'Nein sagen und dazugehören']],
  ['15', 'Zukunft', ['Was kann ich gut?', 'Ziele erreichen', 'Berufe entdecken', 'Mich vorstellen']],
];
// Fünf Bereiche (nach den fünf Kernkompetenzen des sozial-emotionalen Lernens, CASEL): Reihenfolge für die Übersicht und den Lernpfad
export const KOMPASS_BEREICHE = [
  { id: 'ich', sy: '🪞', name: 'Mich kennen', text: 'Wer bin ich, was fühle und denke ich?', hefte: ['01', '02', '04', '11'] },
  { id: 'steuern', sy: '🧭', name: 'Mich steuern', text: 'Mit Druck, Ärger, Energie und Ablenkung umgehen.', hefte: ['03', '06', '08', '12'] },
  { id: 'andere', sy: '👀', name: 'Andere verstehen', text: 'Sich in andere hineinversetzen und respektvoll sein.', hefte: ['13'] },
  { id: 'miteinander', sy: '🤝', name: 'Miteinander', text: 'Klasse, Grenzen, Freundschaft und Mobbing.', hefte: ['00', '05', '09', '10'] },
  { id: 'entscheiden', sy: '🚦', name: 'Gut entscheiden', text: 'Im Netz, bei Risiken und für die Zukunft.', hefte: ['07', '14', '15'] },
];
// Kapitelfarben wie im Heft, für das dunkle Kurs-Fenster aufgehellt
export const KP_FARBEN = { 1: ['#a99cff', '#6f63e0', '#5a4fcf'], 2: ['#5fd6b8', '#14a585', '#0e8a73'], 3: ['#ffc15a', '#f08c1a', '#e08a0b'], 4: ['#ff8fb0', '#e0507a', '#d4446c'] };
export const kpCode = (heft, nr) => 'KP' + heft + '-' + nr;

export const KOMPASS = { ...KP00, ...KP01, ...KP02, ...KP03, ...KP04, ...KP05, ...KP06, ...KP07, ...KP08, ...KP09, ...KP10, ...KP11, ...KP12, ...KP13, ...KP14, ...KP15 };

// Zwickmühle je Kapitel: steht vor dem letzten „Mein Plan“
for (const [code, z] of Object.entries(ZWICK)) {
  const T = KOMPASS[code] && KOMPASS[code].teile; if (!T) continue;
  let i = T.length - 1; while (i > 0 && T[i].art !== 'wahl') i--;
  T.splice(i, 0, { id: 'zwick', art: 'zwick', t: 'Zwickmühle', sy: '⚖️', x: z.kurz, z,
    blatt: (e) => [['Zwickmühle „' + z.kurz + '“', z.o[e.a][0] + (e.a === e.b ? '' : ' → ' + z.o[e.b][0])], ['Wichtiger war mir', z.w[e.wert].join(' ')]] });
}
