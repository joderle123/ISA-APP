// „Kleine Verletzung“: Regeln ohne Grafik. Minuten laufen im Zeitraffer: 1 Sekunde Spiel = 1 Minute.
export const RUNDEN = { knie: { sy: '🩹', titel: 'Aufgeschürft', text: 'Vom Rad gefallen, Sand im Knie.' }, nase: { sy: '👃', titel: 'Nasenbluten', text: 'Kopf nach hinten, sagt der Reflex. Und jetzt?' }, brand: { sy: '🔥', titel: 'Verbrannt', text: 'Heiße Pfanne angefasst.' } };
export const KNIE = { x: 0, y: 0.56, z: 0, rx: 0.068, ry: 0.07, rz: 0.066 }, MINUTEN = { nase: 10, brand: 10 };
// Punkt auf der Kniescheibe (x, y als Abstand zur Mitte)
export const aufKnie = (x, y, hoch = 0) => KNIE.z + (KNIE.rz + hoch) * Math.sqrt(Math.max(0.02, 1 - (x / KNIE.rx) ** 2 - (y / KNIE.ry) ** 2));
export const koerner = () => Array.from({ length: 15 }, (_, i) => { const w = i * 2.4, r = 0.006 + 0.0235 * Math.sqrt((i + 0.5) / 15); return { x: Math.cos(w) * r, y: Math.sin(w) * r * 0.85, fest: i % 5 === 2 ? 1.3 : 0.55, weg: 0 }; });
export const tropfen = () => Array.from({ length: 9 }, (_, i) => { const w = i / 9 * Math.PI * 2 + 0.2; return { x: Math.cos(w) * 0.038, y: Math.sin(w) * 0.036, weg: false }; });
// Nasenbluten: Neigung < 0 = nach hinten, > 0 = nach vorn. Griff: 0 = Nasenspitze, 1 = Nasenwurzel
export const neigungOk = (n) => n >= 0.28, griffOk = (h) => h > -0.35 && h < 0.5;
export const grad = (T) => Math.round(6 + T * 50);          // Hahn 0…1 → Wasser in °C
export const wasserArt = (T) => { const g = grad(T); return g < 13 ? 'eisig' : g <= 27 ? 'gut' : g <= 34 ? 'lau' : 'heiss'; };
export const sterneWunde = (fehler) => (fehler === 0 ? 3 : fehler <= 2 ? 2 : 1);
