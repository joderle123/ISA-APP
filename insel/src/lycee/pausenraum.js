// Annexe Junglinster – Pausenraum in der Kantine (Umbau 3.12.2026: kein Dorf und kein Jugendhaus mehr).
// West-Hälfte der Kantine (x 8 … 18): Billard, Tischkicker, Spielautomat „Kevin rennt“, Tanzfläche, Rekord-Tafel und
// Pokal-Regal an der Westwand. Im Osten an der Theke bleiben drei Tische zum Essen. Alle Maße in Metern.
export const PAUSE_ECKE = (r, c) => r === 0 || (r === 1 && c === 0);   // Kantinen-Tische (Reihe r, Spalte c), die Platz machen
export const ARCADE = { x: 14.3, z: -13.55 };                           // Automat an der Nordwand, Bildschirm nach Süden
export const TANZ = { x: 12.4, z: -5.0 };                               // 3 × 3 Leuchtfliesen
export const REKORD_TAFEL = { x: 8.24, z: -10.15 };                     // Westwand (Bild nach Osten)
export const POKAL_REGAL = { x: 8.16, z0: -13.7, z1: -11.2 };           // Westwand, links von der Rekord-Tafel
