// Funkenreich: Schnittstelle zu den Lernkursen. Das Lernbuch, die Lehrkräfte in den Unterrichtsräumen und alle Lern-Schranken
// rufen nur diese Funktionen. Dahinter steht die Kurs-Maschine (kursmaschine.js: Kompass-Kapitel und Prüfungs-Trainings aus
// Annexe Junglinster, eigene Kapitel des Funkenreichs); main.js meldet sie mit kurse.anbieter(…) an.
//   kurse.starten(id)     → Promise<'fertig' | 'teil' | 'pause' | 'zu' | 'fehler'>  ('fertig' = Thema/Modul jetzt ganz gelernt,
//                            'teil' = ein Kapitel geschafft, aber das Thema hat noch weitere)
//   kurse.istFertig(id)   → true | false
//   kurse.fortschritt(id) → 0 … 1
//   kurse.kapitel(id)     → [{ code, titel, kicker, a, f, annexe, et, etn }]  (leer ohne Anbieter)
//   kurse.etappen()       → geschaffte Etappen in allen Prüfungs-Trainings zusammen
//   kurse.offen()         → true, solange ein Kurs-Fenster offen ist
// id: Thema (z. B. 'gefuehle', 'mobbing') oder Fach-Modul (z. B. 'mathe1', 'deutsch3').
let anbieter = null;
// Ohne Anbieter (Tests, die nur das Spiel prüfen): Lernstand des Helden (spiel.js)
const platzhalter = { starten: null, istFertig: null, fortschritt: null };
export function platzhalterSetzen(p) { Object.assign(platzhalter, p); }
export function anbieterSetzen(a) { anbieter = a; }
const quelle = () => anbieter || platzhalter;
export const kurse = {
  starten(id) { const q = quelle(); return q.starten ? Promise.resolve(q.starten(id)) : Promise.resolve('zu'); },
  istFertig(id) { const q = quelle(); return q.istFertig ? !!q.istFertig(id) : false; },
  fortschritt(id) { const q = quelle(); return q.fortschritt ? Math.max(0, Math.min(1, +q.fortschritt(id) || 0)) : 0; },
  kapitel(id) { const q = quelle(); return q.kapitel ? q.kapitel(id) : []; },
  etappen() { const q = quelle(); return q.etappen ? q.etappen() : 0; },
  offen() { const q = quelle(); return q.offen ? !!q.offen() : false; },
  get echt() { return !!anbieter; },
  anbieter: anbieterSetzen,
};
export default kurse;
