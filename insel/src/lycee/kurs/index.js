// Annexe Junglinster – Verzeichnis der REAL-TALK-Aktivitäten (Code aus dem Heft → eigenes Fenster statt Welt-Mission).
// Je Stunde die Form, die sie braucht. Noch nicht umgebaute Codes laufen weiter als Welt-Mission (missionen/hNN.js).
import { createKursRahmen, spielResuemeeHtml, spielText } from './rahmen.js';
import { tankSpiel } from './tank.js';
import { regelSpiel } from './regel.js';
import { busSpiel } from './bus.js';
import { lotseSpiel } from './lotse.js';
import { leiseSpiel } from './leise.js';
import { starkSpiel } from './stark.js';
import { wortSpiel } from './wort.js';
import { steuerSpiel } from './steuer.js';
import { alarmSpiel } from './alarm.js';
import { mischSpiel } from './misch.js';
import { zahlSpiel } from './zahl.js';

export const KURSSPIELE = {
  'REGEL-12': { titel: 'Was hier bleibt', kicker: 'REAL TALK #00 · Stunde 1 · Die Regeln', a1: '#8ea2ff', a2: '#b48cff', runden: ['Die Kette', 'Bleibt das hier?', 'Der heiße Stuhl', '5-4-3-2-1', 'Mein Vertrag'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Gruppen-Vertrag', spiel: regelSpiel },
  'BUS-12': { titel: 'Mehr, als man sieht', kicker: 'REAL TALK #00 · Stunde 2 · Fragen und nachhaken', a1: '#5ee0b0', a2: '#7cc7ff', runden: ['Fragen-Ampel', 'Der Eisberg', 'Meine Ampel'], dauer: 'etwa 15 Minuten · 2 Teile, dann deine Fragen-Ampel', spiel: busSpiel },
  'LOTSE-3': { titel: 'Wer führt, trägt', kicker: 'REAL TALK #00 · Stunde 3 · Ein Team?', a1: '#ffd166', a2: '#ff9f43', runden: ['Blind-Lotse', 'Augen zu', 'Bis 20', 'Team-Check', 'Team-Ausweis'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Team-Ausweis', spiel: lotseSpiel },
  'LEISE-4': { titel: 'Die stille Idee', kicker: 'REAL TALK #01 · Stunde 2 · Laut oder leise', a1: '#7cc7ff', a2: '#a77bff', runden: ['Ideen-Runde', 'Du leitest', 'Mythos oder Fakt', 'Mein Profil'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Laut-leise-Profil', spiel: leiseSpiel },
  'STARK-24': { titel: 'Was nicht drinsteht', kicker: 'REAL TALK #01 · Stunde 3 · Was du kannst', a1: '#7fd67a', a2: '#ffd166', runden: ['Die Akte', 'Kehrseite', 'Stärken-Markt', 'Mein Baum', 'Mein Blatt'], dauer: 'etwa 20 Minuten · 4 Teile, dann dein Baum der Stärken als Blatt', spiel: starkSpiel },
  'WORT-6': { titel: 'Mehr als zwei Wörter', kicker: 'REAL TALK #02 · Stunde 1 · Gefühle benennen', a1: '#ff9f7a', a2: '#a77bff', runden: ['Der Übersetzer', 'Die Laut-Leiter', 'Aus aller Welt', 'Meine Wort-Leiter'], dauer: 'etwa 15 Minuten · 3 Teile, dann deine Wort-Leiter', spiel: wortSpiel },
  'STEUER-5': { titel: 'Wer fährt?', kicker: 'REAL TALK #02 · Stunde 2 · Wer sitzt am Steuer?', a1: '#ffd166', a2: '#a77bff', runden: ['Das Steuerpult', 'Unter dem Egal', 'Die Pult-Wette', 'Mein Steuerpult'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Steuerpult', spiel: steuerSpiel },
  'ALARM-3': { titel: 'Das erste Signal', kicker: 'REAL TALK #02 · Stunde 3 · Körper-Alarm', a1: '#ff8a7a', a2: '#ffd166', runden: ['Körper-Karte', 'Signal-Scanner', 'Erstes Signal', 'Mein Blatt'], dauer: 'etwa 15 Minuten · 3 Teile, dann deine Körper-Karte', spiel: alarmSpiel },
  'MISCH-10': { titel: 'Der Deckel', kicker: 'REAL TALK #02 · Stunde 4 · Wut ist der Deckel', a1: '#ff6b5e', a2: '#5aa9ff', runden: ['Ines’ Torte', 'Wut-Übersetzer', 'Amira und Chloé', 'Meine Klappkarte'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Übersetzer zum Knicken', spiel: mischSpiel },
  'ZAHL-100': { titel: 'Das Thermometer', kicker: 'REAL TALK #03 · Stunde 1 · Die Zahl', a1: '#3ddc97', a2: '#ff5d73', runden: ['Zonen-Check', 'Druck-Tag', 'Finns Tag', 'Mein Thermometer'], dauer: 'etwa 15 Minuten · 3 Teile, dann dein Thermometer', spiel: zahlSpiel },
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
    const andere = (c) => { const km = (((zustand() || {}).merke || {}).km || {}); return (km.spiele || {})[c] || null; };
    const spiel = k.spiel({ R, stand, look: api.look ? api.look() : {}, sichern, fertig, andere });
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
