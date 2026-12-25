// Stufen im Spiel: Modul 1–9 (Voie de préparation) und Technique 7e, 6e, 5e (Voie d’orientation).
// Gespeichert wird eine Zahl: 1–9 = Modul, 17/16/15 = 7e/6e/5e (Speicherwerte, nie ändern).
import { PT_FAECHER, PT_TECHNIK, ptCode, ptDa } from './kurs/pruefung-daten.js';
export const TE = { 17: '7e', 16: '6e', 15: '5e' };
export const TE_NR = [17, 16, 15];
export const stufeKurz = (n) => TE[n] || String(n);
export const stufeName = (n) => (TE[n] ? 'Technique ' + TE[n] : 'Modul ' + n);
const KUERZEL = { deutsch: 'de', mathe: 'ma', francais: 'fr' };
// Code des Prüfungs-Trainings zur Stufe (TEST-MA3, TEST-MA7E) oder '' wenn es keins gibt
export const testCode = (fach, n) => { const c = ptCode(KUERZEL[fach], TE[n] ? TE[n].toUpperCase() : n); return ptDa(c) ? c : ''; };
// Stufen eines Fachs nur mit Titel (Français: am Platz gibt es das Prüfungs-Training)
export const nurTitel = (fach) => { const f = KUERZEL[fach], z = PT_FAECHER.find((x) => x[0] === f), t = PT_TECHNIK[f] || [];
  return z[2].map((titel, i) => ({ nr: i + 1, titel, ziele: [], blaetter: [] })).concat(TE_NR.map((nr, i) => ({ nr, kurz: TE[nr], titel: t[i] || '', ziele: [], blaetter: [] }))); };
