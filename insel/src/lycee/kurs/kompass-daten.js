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
];
// Kapitelfarben wie im Heft, für das dunkle Kurs-Fenster aufgehellt
export const KP_FARBEN = { 1: ['#a99cff', '#6f63e0', '#5a4fcf'], 2: ['#5fd6b8', '#14a585', '#0e8a73'], 3: ['#ffc15a', '#f08c1a', '#e08a0b'], 4: ['#ff8fb0', '#e0507a', '#d4446c'] };
export const kpCode = (heft, nr) => 'KP' + heft + '-' + nr;

export const KOMPASS = { ...KP00, ...KP01, ...KP02, ...KP03, ...KP04, ...KP05, ...KP06, ...KP07, ...KP08 };
