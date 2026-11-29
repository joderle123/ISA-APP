// Annexe Junglinster – Verzeichnis der REAL-TALK-Aktivitäten (Code aus dem Heft → eigenes Fenster statt Welt-Mission).
// Je Stunde die Form, die sie braucht. Noch nicht umgebaute Codes laufen weiter als Welt-Mission (missionen/hNN.js).
import { createKursRahmen, spielResuemeeHtml, spielText } from './rahmen.js';
import { tankSpiel } from './tank.js';
import { regelSpiel } from './regel.js';

export const KURSSPIELE = {
  'REGEL-12': { titel: 'Was hier bleibt', kicker: 'REAL TALK #00 · Stunde 1 · Die Regeln', a1: '#8ea2ff', a2: '#b48cff', runden: ['Die Kette', 'Bleibt das hier?', 'Der heiße Stuhl', '5-4-3-2-1', 'Mein Vertrag'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Gruppen-Vertrag', spiel: regelSpiel },
  'TANK-6': { titel: 'Reserve', kicker: 'REAL TALK #01 · Stunde 1 · Leerer Tank', a1: '#ffb35c', a2: '#ff6f61', runden: ['Montag', 'Dienstag', 'Mittwoch', 'Mein Tag', 'Mein Tank-Check'], dauer: 'etwa 30 Minuten · 4 Runden, dann dein Tank-Check', spiel: tankSpiel },
};

export function createKurs({ ui, ton, vib, zustand, sichern, api }) {
  const rahmen = createKursRahmen({ ui, ton, vib, zustand, sichern });
  // startet die Aktivität; fertig(eintrag) speichert das Resümee. Ergebnis: 'fertig' (zum ersten Mal ganz durch), 'pause' oder 'zu'
  async function starten(code, { fertig }) {
    const k = KURSSPIELE[code]; if (!k) return null;
    const stand = rahmen.speicher(code);
    const R = rahmen.oeffne({ code, kicker: k.kicker, titel: k.titel, a1: k.a1, a2: k.a2, runden: k.runden });
    R.spielerName = (zustand() || {}).name || '';
    const spiel = k.spiel({ R, stand, look: api.look ? api.look() : {}, sichern, fertig });
    try {
      const erg = await spiel.lauf();
      R.schliessen();
      return erg || 'zu';
    } catch (e) {
      if (e && e.zu) { sichern(); return 'pause'; }
      R.schliessen();
      throw e;
    }
  }
  return { hat: (code) => !!KURSSPIELE[code], info: (code) => KURSSPIELE[code], starten, resuemeeHtml: spielResuemeeHtml, text: spielText, offen: () => rahmen.offen() };
}
