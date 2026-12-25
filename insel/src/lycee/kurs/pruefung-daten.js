// Prüfungs-Trainings je Fach und Modul (Auftrag 2.12.2026): eine Quelle für Spiel (index.js), 🎟-Fenster (kursmission.js) und Garderobe.
// Code: TEST-<Fach><Modul>, z. B. TEST-MA1, TEST-DE3. Français Modul 1 bleibt das eigene TEST-FR1 (fr1.js).
import DE1 from './pt-de1.js';
import DE2 from './pt-de2.js';
import DE3 from './pt-de3.js';
import DE4 from './pt-de4.js';
import DE5 from './pt-de5.js';
import DE6 from './pt-de6.js';
import DE7 from './pt-de7.js';
import DE8 from './pt-de8.js';
import DE9 from './pt-de9.js';
import FR2 from './pt-fr2.js';
import FR3 from './pt-fr3.js';
import FR4 from './pt-fr4.js';
import FR5 from './pt-fr5.js';
import FR6 from './pt-fr6.js';
import FR7 from './pt-fr7.js';
import FR8 from './pt-fr8.js';
import FR9 from './pt-fr9.js';
import MA1 from './pt-ma1.js';
import MA2 from './pt-ma2.js';
import MA3 from './pt-ma3.js';
import MA4 from './pt-ma4.js';
import MA5 from './pt-ma5.js';
import MA6 from './pt-ma6.js';
import MA7 from './pt-ma7.js';
import MA8 from './pt-ma8.js';
import MA9 from './pt-ma9.js';
import TMA7 from './pt-t-ma7e.js';
import TMA6 from './pt-t-ma6e.js';
import TMA5 from './pt-t-ma5e.js';
import TDE7 from './pt-t-de7e.js';
import TDE6 from './pt-t-de6e.js';
import TDE5 from './pt-t-de5e.js';
import { FR7E, FR6E, FR5E } from './pt-t-fr.js';

const LISTE = [DE1, DE2, DE3, DE4, DE5, DE6, DE7, DE8, DE9, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR9, MA1, MA2, MA3, MA4, MA5, MA6, MA7, MA8, MA9, TDE7, TDE6, TDE5, TMA7, TMA6, TMA5, FR7E, FR6E, FR5E];
export const PRUEFUNGEN = Object.fromEntries(LISTE.map((d) => [d.code, d]));
export const ptCode = (fach, nr) => 'TEST-' + fach.toUpperCase() + nr;
// Zeilen im 🎟-Fenster: Fach, Name, Modul-Themen 1–9 (kurz, wie in den Modulheften)
export const PT_FAECHER = [
  ['de', '📘 Deutsch', ['Ich und die anderen', 'Stadt, Sport, Ideen', 'Andere Länder', 'Kaufen und Geld', 'Luxemburg entdecken', 'Arbeit und Beruf', 'Medien und Werbung', 'Konsum und Umwelt', 'Arbeitswelt']],
  ['ma', '📐 Mathe', ['Zahlen, Rechnen, Größen', 'Dezimalzahlen, Geometrie', 'Fläche, Statistik', 'Brüche, Prozente', 'Negative Zahlen, Dreisatz', 'Vorzeichen, Terme', 'Gleichungen, Volumen', 'Potenzen, Brüche', 'Polynome, Pythagoras']],
  ['fr', '📗 Français', ['Moi et mon école', 'Moi et les autres', 'Bien-être, vacances', 'Médias et stars', 'Hier et aujourd’hui', 'Nature et avenir', 'Voyages, émotions', 'Famille et santé', 'La vie culturelle']],
];
// Technique (Voie d’orientation): 7e, 6e, 5e – Themen in dieser Reihenfolge, Codes TEST-MA7E, TEST-DE6E, TEST-FR5E …
export const TECHNIK_KLASSEN = ['7E', '6E', '5E'];
export const PT_TECHNIK = {
  de: ['Wortarten, Fälle, Erzählen', 'Satzbau, Zeiten, Inhaltsangabe', 'Indirekte Rede, Argumente'],
  ma: ['Zahlen, Brüche, Daten', 'Prozente, Terme, Körper', 'Gleichungen, Pythagoras, Zufall'],
  fr: ['Présent, passé, projets', 'Récit, pronoms, futur', 'Hypothèses, subjonctif, débat'],
};
export const ptDa = (code) => !!PRUEFUNGEN[code] || code === 'TEST-FR1';
