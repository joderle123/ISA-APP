// Vorlesen mit der Stimme des Geräts (nichts verlässt das Gerät). danach() läuft genau einmal, auch ohne Stimme oder wenn der Browser das Ende nicht meldet.
import { stimme } from './laden.js';
export function sprecher(sp, da, tempo = 0.88) {
  let nr = 0; const still = () => { nr++; try { window.speechSynthesis.cancel(); } catch (e) { /* ohne Ton */ } };
  return { still, kann: () => !!stimme(sp), sprich(t, hoehe = 1, danach = null) { still(); const n = nr, v = stimme(sp); let fertig = false; const ende = () => { if (fertig || n !== nr || !da()) return; fertig = true; if (danach) danach(); }; if (!v) { setTimeout(ende, 500 + t.length * 22); return; }
    try { const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = tempo; u.pitch = hoehe; u.onend = u.onerror = ende; window.speechSynthesis.speak(u); setTimeout(ende, 2600 + t.length * 110); } catch (e) { setTimeout(ende, 900); } } };
}
