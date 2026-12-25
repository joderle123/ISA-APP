// Annexe Junglinster – Verzeichnis der Lern-Aktivitäten im eigenen Fenster: Prüfungs-Trainings (TEST-…) und Kompass-Vertiefungen (KP…).
// Umbau 3.12.2026: die REAL-TALK-Aktivitäten sind durch den Kompass ersetzt (Dateien im Git-Verlauf).
import { createKursRahmen, spielResuemeeHtml, spielText } from './rahmen.js';
import { testFr1Spiel } from './fr1.js';
import { kompassSpiel, kernTeile } from './kompass.js';
import { KOMPASS, KP_FARBEN, KOMPASS_HEFTE } from './kompass-daten.js';
import { pruefungSpiel, FAECHER } from './pruefung.js';
import { stufeText } from './pruefung-hilfe.js';
import { PRUEFUNGEN } from './pruefung-daten.js';

export const KURSSPIELE = {
  // Prüfungs-Training (Auftrag 30.11.2026): Français · Module 1 – kein REAL TALK, eigene Reihe (reihe/badge in kurs-missionen.json)
  'TEST-FR1': { titel: 'Prêt pour le test !', kicker: 'Français · Module 1 · Prüfungs-Training', a1: '#5ec8ff', a2: '#b48cff', runden: ['Les jours', 'L’heure', 'Emploi du temps', 'Être et avoir', 'Aller', 'Texte inconnu', 'Mon texte', 'Test blanc'], dauer: 'jeden Tag etwa 10 Minuten · so oft du willst', spiel: testFr1Spiel },
};

// Kompass-Vertiefungen (Auftrag 1.12.2026): je Kapitel der Kompass-Hefte ein Spiel, Inhalte in kompass-daten.js
for (const [code, d] of Object.entries(KOMPASS)) {
  const f = KP_FARBEN[d.nr];
  KURSSPIELE[code] = { titel: d.titel, frage: d.frage, kicker: 'Kompass #' + d.heft + ' ' + ((KOMPASS_HEFTE.find((h) => h[0] === d.heft) || [])[1] || '') + ' · Kapitel ' + d.nr, a1: f[0], a2: f[1], runden: d.teile.map((t) => t.t),
    dauer: 'etwa 15 Minuten · ' + kernTeile(d).length + ' Teile, dann Kapitel-Check und dein Blatt', spiel: kompassSpiel({ ...d, code, a1: f[0], a2: f[1], akzent: f[2] }) };
}

// Prüfungs-Trainings (Auftrag 2.12.2026): je Fach und Modul ein Lernweg wie TEST-FR1, Inhalte in pt-*.js
for (const [code, d] of Object.entries(PRUEFUNGEN)) {
  KURSSPIELE[code] = { titel: d.titel, kicker: FAECHER[d.fach].name + ' · ' + stufeText(d, FAECHER[d.fach].modul) + ' · Prüfungs-Training', a1: d.a1, a2: d.a2, runden: d.etappen.map((e) => e.t).concat('Probe-Test'),
    dauer: 'jeden Tag etwa 10 Minuten · so oft du willst', spiel: pruefungSpiel(d) };
}

export function createKurs({ ui, ton, vib, zustand, sichern, api }) {
  const rahmen = createKursRahmen({ ui, ton, vib, zustand, sichern });
  // startet die Aktivität; fertig(eintrag) speichert das Resümee. Ergebnis: 'fertig' (zum ersten Mal ganz durch), 'pause' oder 'zu'
  async function starten(code, { fertig }) {
    const k = KURSSPIELE[code]; if (!k) return null;
    const stand = rahmen.speicher(code);
    const R = rahmen.oeffne({ code, kicker: k.kicker, titel: k.titel, a1: k.a1, a2: k.a2, runden: k.runden });
    R.training = api.training || null;
    R.spielerName = (zustand() || {}).name || '';
    const andere = (c) => { const km = (((zustand() || {}).merke || {}).km || {}); return (km.spiele || {})[c] || null; };
    const spiel = k.spiel({ R, stand, look: api.look ? api.look() : {}, sichern, fertig, andere, jetons: (n, w) => { if (api.jetons) api.jetons(n, w); } });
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
