// „Babysitten“: Regeln ohne Grafik. Ein Baby spricht mit dem Körper. Unruhe 0…100, Schlaf 0…1, Nerven 0…100 (die eigenen).
export const RUNDEN = {
  lesen: { sy: '👀', titel: 'Was will es?', text: 'Es redet nicht. Schau auf Augen, Hände und Mund, dann tu etwas.' },
  bett: { sy: '🌙', titel: 'Ins Bett', text: 'Bett frei räumen, wiegen, ablegen. Und bloß nicht aufwecken.' },
  schrei: { sy: '🔊', titel: 'Es hört nicht auf', text: 'Satt, sauber, und es schreit trotzdem. Was machst du mit dir?' },
};
export const reihe = (n) => (n % 2 ? ['hunger', 'luft', 'spiel', 'muede'] : ['spiel', 'hunger', 'luft', 'muede']);
// Flasche: Anteil Milch f, Neigung w (0 = waagrecht, 90° = senkrecht über dem Mund). Der Sauger muss voll Milch stehen.
export const FL = { lang: 0.115, r: 0.027 };
export function milchstand(f, hoehe, s) { const c = Math.sqrt(Math.max(0, 1 - s * s)), a = Math.min(0, s * FL.lang) - FL.r * c, b = Math.max(0, s * FL.lang) + FL.r * c; return hoehe + a + f * (b - a); }   // Höhe des Milchspiegels; hoehe = Ansatz des Saugers
export const saugerVoll = (f, w) => milchstand(f, 0, Math.sin(w)) > -0.003;
export const ZUSTEIL = 1.28;
// Wiegen: aus den Umkehrpunkten des Fingers. weite in Metern, dauer = Sekunden je Richtung
export const wiegeGuete = (weite, dauer) => (dauer < 0.5 || weite / dauer > 0.42 ? -1 : weite < 0.035 ? 0 : dauer <= 2.6 ? 1 : 0.5);
// Klopfen: Abstand zweier Klapse in Sekunden
export const klopfGuete = (d) => (d < 0.32 ? -1 : d <= 1.5 ? 1 : 0.4);
export const KLOPFEN = 7, TIEF = 1.25;   // Schlaf über 1: erst wenn der Arm schlaff hängt, schläft es fest
export const ABLEGEN = 0.2;              // Meter je Sekunde, schneller schreckt es auf
export const sterneBaby = (fehler) => (fehler <= 1 ? 3 : fehler <= 3 ? 2 : 1);
export const sterneSchrei = (s) => (s.angerufen && s.ab < 75 ? 3 : s.ab < 100 ? 2 : 1);
