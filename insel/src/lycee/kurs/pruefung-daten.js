// Prüfungs-Trainings je Fach und Modul (Auftrag 2.12.2026): eine Quelle für Spiel (index.js), 🎟-Fenster (kursmission.js) und Garderobe.
// Code: TEST-<Fach><Modul>, z. B. TEST-MA1, TEST-DE3. Français Modul 1 bleibt das eigene TEST-FR1 (fr1.js).
import MA1 from './pt-ma1.js';
import DE1 from './pt-de1.js';

const LISTE = [DE1, MA1];
export const PRUEFUNGEN = Object.fromEntries(LISTE.map((d) => [d.code, d]));
export const ptCode = (fach, nr) => 'TEST-' + fach.toUpperCase() + nr;
// Zeilen im 🎟-Fenster: Fach, Name, Modul-Themen 1–9 (kurz, wie in den Modulheften)
export const PT_FAECHER = [
  ['de', '📘 Deutsch', ['Ich und die anderen', 'Stadt, Sport, Ideen', 'Andere Länder', 'Kaufen und Geld', 'Luxemburg entdecken', 'Arbeit und Beruf', 'Medien und Werbung', 'Konsum und Umwelt', 'Arbeitswelt']],
  ['ma', '📐 Mathe', ['Zahlen, Rechnen, Größen', 'Dezimalzahlen, Geometrie', 'Fläche, Statistik', 'Brüche, Prozente', 'Negative Zahlen, Dreisatz', 'Vorzeichen, Terme', 'Gleichungen, Volumen', 'Potenzen, Brüche', 'Polynome, Pythagoras']],
  ['fr', '📗 Français', ['Moi et mon école', 'Moi et les autres', 'Bien-être, vacances', 'Médias et stars', 'Hier et aujourd’hui', 'Nature et avenir', 'Voyages, émotions', 'Famille et santé', 'La vie culturelle']],
];
export const ptDa = (code) => !!PRUEFUNGEN[code] || code === 'TEST-FR1';
