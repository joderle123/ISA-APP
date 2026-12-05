// Funkenreich: Klänge und Musik, rein erzeugt (../engine/audio.js und music.js). Start erst nach der ersten Berührung.
import { createAudio } from '../engine/audio.js';
import { createMusic } from '../engine/music.js';

export function createTon() {
  const audio = createAudio();
  let music = null, an = true, letzte = {};
  const reg = (name, fn) => audio.register(name, (ctx, bus, hall, o) => fn(ctx, bus, ctx.currentTime, o || {}));
  const osz = (ctx, bus, typ, f, t, a, peak, dcy, f2) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dcy);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + a + dcy + 0.05);
  };
  const rausch = (ctx, bus, t, dur, typ, f, q, peak, f2) => {
    const n = audio.helpers.noise(); if (!n) return;
    const fl = ctx.createBiquadFilter(); fl.type = typ; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(fl); fl.connect(g); g.connect(bus); n.start(t, Math.random()); n.stop(t + dur + 0.05);
  };
  reg('hieb', (c, b, t) => rausch(c, b, t, 0.12, 'bandpass', 2200, 1.2, 0.16, 700));
  reg('wirbel', (c, b, t) => { rausch(c, b, t, 0.35, 'bandpass', 600, 1, 0.2, 2600); rausch(c, b, t + 0.1, 0.3, 'bandpass', 900, 1, 0.12, 3000); });
  reg('pfeil', (c, b, t) => { rausch(c, b, t, 0.1, 'highpass', 3000, 0.7, 0.08); osz(c, b, 'triangle', 420, t, 0.003, 0.08, 0.08, 220); });
  reg('zauber', (c, b, t) => { osz(c, b, 'sine', 600, t, 0.01, 0.1, 0.22, 1400); osz(c, b, 'triangle', 900, t + 0.03, 0.01, 0.05, 0.2, 1900); });
  reg('treffer', (c, b, t) => { rausch(c, b, t, 0.07, 'lowpass', 1400, 0.8, 0.22); osz(c, b, 'square', 150, t, 0.002, 0.06, 0.06, 90); });
  reg('krit', (c, b, t) => { rausch(c, b, t, 0.12, 'lowpass', 2400, 0.8, 0.28); osz(c, b, 'triangle', 880, t, 0.002, 0.12, 0.18, 1320); osz(c, b, 'sine', 1760, t + 0.04, 0.002, 0.06, 0.2); });
  reg('tod', (c, b, t) => { [880, 1175, 1568].forEach((f, i) => osz(c, b, 'sine', f, t + i * 0.05, 0.004, 0.07, 0.25)); rausch(c, b, t, 0.25, 'highpass', 5000, 0.5, 0.05); });
  reg('bossTod', (c, b, t) => { [392, 523, 659, 784, 1047].forEach((f, i) => osz(c, b, 'triangle', f, t + i * 0.12, 0.01, 0.12, 0.6)); rausch(c, b, t, 1.2, 'lowpass', 400, 0.7, 0.25, 80); });
  reg('gold', (c, b, t) => { osz(c, b, 'square', 1568, t, 0.002, 0.035, 0.06); osz(c, b, 'square', 2093, t + 0.05, 0.002, 0.035, 0.1); });
  reg('beute', (c, b, t) => { osz(c, b, 'triangle', 660, t, 0.004, 0.08, 0.1); osz(c, b, 'triangle', 990, t + 0.06, 0.004, 0.08, 0.14); });
  reg('selten', (c, b, t) => { [784, 988, 1175, 1568].forEach((f, i) => osz(c, b, 'sine', f, t + i * 0.07, 0.005, 0.1, 0.35)); });
  reg('levelup', (c, b, t) => { [523, 659, 784, 1047, 1319].forEach((f, i) => { osz(c, b, 'triangle', f, t + i * 0.09, 0.01, 0.12, 0.5); osz(c, b, 'sine', f * 2, t + i * 0.09, 0.01, 0.04, 0.4); }); });
  reg('aua', (c, b, t) => { osz(c, b, 'sawtooth', 220, t, 0.004, 0.08, 0.12, 110); rausch(c, b, t, 0.08, 'lowpass', 900, 0.8, 0.15); });
  reg('ausweichen', (c, b, t) => rausch(c, b, t, 0.18, 'bandpass', 900, 1.5, 0.14, 2800));
  reg('trank', (c, b, t) => { for (let i = 0; i < 4; i++) osz(c, b, 'sine', 500 + i * 140, t + i * 0.06, 0.01, 0.07, 0.1, 900 + i * 140); });
  reg('essen', (c, b, t) => { rausch(c, b, t, 0.06, 'bandpass', 1800, 2, 0.12); rausch(c, b, t + 0.12, 0.06, 'bandpass', 1600, 2, 0.12); });
  reg('aufwertJa', (c, b, t) => { osz(c, b, 'square', 1200, t, 0.001, 0.08, 0.3); [659, 880, 1319].forEach((f, i) => osz(c, b, 'triangle', f, t + 0.15 + i * 0.08, 0.01, 0.12, 0.5)); });
  reg('aufwertNein', (c, b, t) => { osz(c, b, 'square', 1200, t, 0.001, 0.08, 0.3); osz(c, b, 'triangle', 330, t + 0.2, 0.01, 0.12, 0.4, 220); osz(c, b, 'triangle', 262, t + 0.45, 0.01, 0.1, 0.5, 180); });
  reg('amboss', (c, b, t) => { osz(c, b, 'square', 1250, t, 0.001, 0.07, 0.35); osz(c, b, 'sine', 2500, t, 0.001, 0.04, 0.5); });
  reg('boss', (c, b, t) => { osz(c, b, 'sawtooth', 90, t, 0.05, 0.2, 0.9, 50); rausch(c, b, t, 0.8, 'lowpass', 500, 1, 0.2, 120); });
  reg('stampf', (c, b, t) => { osz(c, b, 'sine', 70, t, 0.005, 0.35, 0.5, 35); rausch(c, b, t, 0.4, 'lowpass', 300, 0.7, 0.3); });
  reg('explosion', (c, b, t) => { rausch(c, b, t, 0.5, 'lowpass', 1200, 0.7, 0.3, 150); osz(c, b, 'sine', 110, t, 0.005, 0.2, 0.3, 50); });
  reg('schuss', (c, b, t) => osz(c, b, 'triangle', 500, t, 0.005, 0.05, 0.15, 250));
  reg('schrei', (c, b, t) => { osz(c, b, 'sawtooth', 180, t, 0.03, 0.12, 0.45, 260); rausch(c, b, t, 0.4, 'bandpass', 700, 1, 0.12); });
  reg('ruhe', (c, b, t) => { [523, 784, 1047].forEach((f, i) => osz(c, b, 'sine', f, t + i * 0.1, 0.05, 0.07, 0.8)); });
  reg('ausraster', (c, b, t) => { osz(c, b, 'sawtooth', 110, t, 0.02, 0.18, 0.6, 70); rausch(c, b, t, 0.6, 'lowpass', 800, 1, 0.2); });
  reg('niederlage', (c, b, t) => { [392, 330, 262].forEach((f, i) => osz(c, b, 'triangle', f, t + i * 0.25, 0.02, 0.1, 0.5)); });
  reg('tor', (c, b, t) => rausch(c, b, t, 0.5, 'bandpass', 400, 0.8, 0.12, 1600));
  reg('truhe', (c, b, t) => { osz(c, b, 'square', 200, t, 0.002, 0.06, 0.12, 120); [784, 1047, 1319].forEach((f, i) => osz(c, b, 'sine', f, t + 0.15 + i * 0.06, 0.005, 0.08, 0.3)); });
  reg('klick', (c, b, t) => osz(c, b, 'triangle', 900, t, 0.002, 0.05, 0.05));
  reg('anlegen', (c, b, t) => { rausch(c, b, t, 0.1, 'bandpass', 1200, 1, 0.12); osz(c, b, 'square', 700, t + 0.05, 0.002, 0.04, 0.08); });
  reg('karteSelten', (c, b, t) => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => { osz(c, b, 'sine', f, t + i * 0.08, 0.005, 0.09, 0.6); osz(c, b, 'triangle', f / 2, t + i * 0.08, 0.005, 0.05, 0.5); }); });
  reg('richtig', (c, b, t) => { osz(c, b, 'triangle', 784, t, 0.005, 0.1, 0.15); osz(c, b, 'triangle', 1175, t + 0.1, 0.005, 0.1, 0.25); });
  reg('falsch', (c, b, t) => { osz(c, b, 'triangle', 330, t, 0.005, 0.1, 0.18, 280); });

  const ton = {
    play(name) {
      if (!an || !audio.ready) return;
      const jetzt = audio.now; if (letzte[name] && jetzt - letzte[name] < 0.035) return; letzte[name] = jetzt;   // nicht zu viele gleiche Klänge auf einmal
      audio.play(name);
    },
    entsperren() {
      audio.unlock();
      if (!music && audio.ready) { music = createMusic({ audio }); music.setVeil(0); audio.setMusicVolume(0.4); music.start(); if (ton.thema) music.setRegion(ton.thema); }
    },
    thema: null,
    setzeThema(id) { ton.thema = id; if (music) music.setRegion(id); },
    update() { if (music && an) music.update(); if (audio.ready) audio.update(); },
    umgebung(id) { const draussen = id === 'stadt' || id === 'wiese' || id === 'wald'; audio.setAmbience({ day: id === 'wald' ? 0.5 : draussen ? 1 : 0, birds: draussen ? 1 : 0, wind: id === 'wiese' ? 0.5 : draussen ? 0.25 : 0.1, waves: 0, night: id === 'wald' ? 0.7 : 0 }); },
    get an() { return an; },
    umschalten() { an = !an; audio.setVolume(an ? 0.8 : 0); return an; },
  };
  return ton;
}
