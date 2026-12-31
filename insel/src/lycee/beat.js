// 🎹 Beat-Studio (25.12.2026): am Keyboard im Musikraum eigene Beats bauen. Zuerst die Frage „Wofür ist dein Beat?“ – die Stimmung
// bestimmt Tempo, Akkorde und Klang; alle Melodietöne passen immer zusammen (Pentatonik). Drei Plätze, jeder speichert von selbst.
// Einer davon kann auf der Tanzfläche im Hof laufen (hofbau.js nimmt createBeatSpieler). Keine Jetons.
// Spielstand: S.merke.beats = { liste: [{ a, bpm, m: [10 Bitmasken] }], platz, hof, auf }
import { CLUB, clubBuehne } from './beat-3d.js';
export const STIMMUNGEN = {
  laune: { sy: '☀️', name: 'Gute Laune', satz: 'Locker und leicht. Zum Tanzen.', bpm: 108, akk: [48, 43, 45, 41], welle: 'triangle', lang: 0.28, oktave: 12, laut: 0.2, flaeche: 0.022 },
  kraft: { sy: '⚡', name: 'Kraft holen', satz: 'Schnell und klar. Zum Beispiel vor einem Test oder einem Spiel.', bpm: 126, akk: [45, 41, 48, 43], welle: 'square', lang: 0.17, oktave: 0, laut: 0.075, flaeche: 0.018 },
  ruhig: { sy: '🌙', name: 'Runterkommen', satz: 'Langsam und leise. Atme im Takt mit.', bpm: 74, akk: [41, 48, 45, 43], welle: 'sine', lang: 1.1, oktave: 0, laut: 0.2, flaeche: 0.05 },
  schwer: { sy: '🌧️', name: 'Schwerer Tag', satz: 'Langsam und weich. Traurige Musik darf sein.', bpm: 68, akk: [45, 40, 41, 43], welle: 'triangle', lang: 0.9, oktave: 0, laut: 0.17, flaeche: 0.05 },
};
const SPUREN = [['Bassdrum', '#ff5d73'], ['Snare', '#ff9f43'], ['Hi-Hat', '#ffd23f'], ['Klatschen', '#5dfc9a'], ['Bass', '#38c6ff'], ['♪ hoch', '#b18cff'], ['', '#a57dff'], ['', '#986dff'], ['', '#8b5eff'], ['♪ tief', '#7d50f5']];
const TOENE = [72, 69, 67, 64, 62], N = 16;
// Ideen je Stimmung: Bassdrum, Snare, Hi-Hat, Klatschen, Bass, Melodie (1 = hoch … 5 = tief)
const IDEEN = {
  laune: [['x...x...x...x...', '....x.......x...', '..x...x...x...x.', '............x..x', 'x..x..x.x..x..x.', '4.3.1..2.3.4.3..'], ['x..x..x...x.x...', '....x.......x...', 'x.xxx.xxx.xxx.xx', '....x.......x...', 'x.....x.x.....x.', '3..3..2..1...4.5']],
  kraft: [['x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', '................', 'x.xx.xx.x.xx.xx.', '4.4.3.4.2.4.3.5.'], ['x..x..x.x..x..x.', '....x.......x.xx', '..x...x...x...x.', '....x.......x...', 'xxx.xxx.xxx.xx.x', '1...2...3.4.3.2.']],
  ruhig: [['x.......x.......', '................', '....x.......x...', '................', 'x...............', '4...3...1...2...'], ['x.........x.....', '........x.......', '................', '................', 'x.......x.......', '3.....4...2.....']],
  schwer: [['x.........x.....', '........x.......', '................', '................', 'x.......x.......', '1...2...4.......'], ['x.......x.......', '................', '..x...x...x...x.', '................', 'x.....x.........', '4.....3...5.....']],
};
const maske = (z, wert = 'x') => [...z].reduce((m, c, i) => (c === wert ? m | (1 << i) : m), 0);
export function idee(a, nr = 0) { const z = IDEEN[a][nr % IDEEN[a].length]; return { a, bpm: STIMMUNGEN[a].bpm, m: [...z.slice(0, 5).map((t) => maske(t)), ...['1', '2', '3', '4', '5'].map((t) => maske(z[5], t))] }; }
export const beatOk = (b) => !!(b && STIMMUNGEN[b.a] && b.bpm >= 50 && b.bpm <= 180 && Array.isArray(b.m) && b.m.length === SPUREN.length);

// Spielt b.m laufend (Änderungen hört man sofort). Gleiche Schnittstelle wie createRennBeat, dazu schritt(): welcher Schritt klingt gerade.
export function createBeatSpieler(audio, beat) {
  let b = beat; const ctx = audio && audio.context;
  if (!ctx) return { start() {}, stop() {}, setLaut() {}, setStufe() {}, setFlow() {}, setBeat(x) { b = x; }, schritt: () => -1, probe() {}, an: () => false };
  const bus = ctx.createGain(); bus.gain.value = 0; bus.connect((audio.buses && audio.buses.sfx) || ctx.destination);
  const rausch = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.3), ctx.sampleRate); { const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  // weiches Echo für Melodie
  const echo = ctx.createDelay(1), rueck = ctx.createGain(), echoLaut = ctx.createGain(); rueck.gain.value = 0.32; echoLaut.gain.value = 0.28; echo.connect(rueck); rueck.connect(echo); echo.connect(echoLaut); echoLaut.connect(bus);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), aus = (g, t, l) => { g.gain.exponentialRampToValueAtTime(0.0001, t + l); };
  const zisch = (t, laut, lang, f0, typ) => { const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = rausch; f.type = typ; f.frequency.value = f0; g.gain.setValueAtTime(laut, t); aus(g, t, lang); q.connect(f); f.connect(g); g.connect(bus); q.start(t); q.stop(t + lang + 0.02); };
  const ton = (t, m, typ, laut, lang, an = 0.006, zu = null) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = typ; o.frequency.setValueAtTime(hz(m), t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + an); aus(g, t + an, lang); o.connect(g); g.connect(bus); if (zu) g.connect(zu); o.start(t); o.stop(t + an + lang + 0.03); };
  function klang(s, t, takt) {
    const A = STIMMUNGEN[b.a], weich = A.bpm < 90;
    if (s === 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(weich ? 110 : 150, t); o.frequency.exponentialRampToValueAtTime(43, t + 0.13); g.gain.setValueAtTime(weich ? 0.6 : 0.9, t); aus(g, t, 0.26); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.3); }
    else if (s === 1) { zisch(t, weich ? 0.22 : 0.45, 0.17, 1700, 'bandpass'); ton(t, 55, 'triangle', weich ? 0.1 : 0.2, 0.09); }
    else if (s === 2) zisch(t, weich ? 0.09 : 0.17, 0.045, 7800, 'highpass');
    else if (s === 3) { for (const d of [0, 0.012, 0.026]) zisch(t + d, 0.24, d > 0.02 ? 0.13 : 0.02, 1300, 'bandpass'); }
    else if (s === 4) { ton(t, A.akk[takt], weich ? 'sine' : 'triangle', 0.42, weich ? 0.7 : 0.3); if (!weich) ton(t, A.akk[takt], 'sawtooth', 0.05, 0.14); }
    else ton(t, TOENE[s - 5] + A.oktave, A.welle, A.laut, A.lang, 0.006, echo);
  }
  let uhr = null, naechste = 0, n = 0, an = false; const reihe = [];
  function planen() {
    if (naechste < ctx.currentTime - 0.3) naechste = ctx.currentTime + 0.05;   // nach einer Pause der Seite nicht nachholen
    while (naechste < ctx.currentTime + 0.22) {
      const i = n % N, takt = Math.floor(n / N) % 4, A = STIMMUNGEN[b.a], sch = 15 / b.bpm;
      for (let s = 0; s < SPUREN.length; s++) if (b.m[s] & (1 << i)) klang(s, naechste, takt);
      if (i === 0 && b.m[4]) { const g = A.akk[takt] + 12, moll = g % 12 === 9 || g % 12 === 4; for (const d of [0, moll ? 3 : 4, 7]) ton(naechste, g + d, 'triangle', A.flaeche, sch * 15, sch * 1.5); }
      echo.delayTime.setValueAtTime(Math.min(0.95, sch * 3), naechste); reihe.push([naechste, i]); if (reihe.length > 40) reihe.shift(); naechste += sch; n++;
    }
  }
  return {
    start() { if (an) return; an = true; if (ctx.state === 'suspended') ctx.resume(); n = 0; reihe.length = 0; naechste = ctx.currentTime + 0.08; bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0.42, ctx.currentTime, 0.05); planen(); uhr = setInterval(planen, 50); },
    stop(ende = true) { if (an) { an = false; clearInterval(uhr); bus.gain.setTargetAtTime(0, ctx.currentTime, ende ? 0.25 : 0.05); } if (ende) setTimeout(() => { try { bus.disconnect(); } catch (e) { /* schon weg */ } }, 1500); },
    setLaut(v) { bus.gain.setTargetAtTime(v * 1.3, ctx.currentTime, 0.1); }, setStufe() {}, setFlow() {}, setBeat(x) { b = x; }, an: () => an,
    schritt() { let s = -1; for (const [t, i] of reihe) if (t <= ctx.currentTime) s = i; return an ? s : -1; },
    probe(s) { if (!an) { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0.42, ctx.currentTime, 0.01); } klang(s, ctx.currentTime + 0.01, 0); },
  };
}

export function beatStand(S) {
  const M = S.merke; let B = M.beats; if (!B || !Array.isArray(B.liste)) B = M.beats = { liste: [], platz: 0, hof: -1, auf: 0 };
  const VOR = ['laune', 'ruhig', 'kraft']; for (let i = 0; i < 3; i++) if (!beatOk(B.liste[i])) B.liste[i] = idee(VOR[i]);
  if (!(B.platz >= 0 && B.platz < 3)) B.platz = 0; return B;
}
export const hofBeat = (S) => { const B = S && S.merke && S.merke.beats; return B && B.hof >= 0 && beatOk(B.liste[B.hof]) ? B.liste[B.hof] : null; };

// Fenster: → Promise, wenn geschlossen
export function beatStudio({ audio, ui, zustand, sichern, ton, tanzflaeche = () => false, platz, person }) {
  return new Promise((fertig) => {
    const S = zustand(), B = beatStand(S); B.auf = (B.auf || 0) + 1; sichern();
    let b = B.liste[B.platz], nr = 0, haelfte = 0, zurueck = [], raf = 0, alt = -1; const sp = createBeatSpieler(audio, b);
    const mb = audio.buses && audio.buses.music, mbAlt = mb ? mb.gain.value : 0; if (mb) mb.gain.setTargetAtTime(0, audio.context.currentTime, 0.15);
    const k = ui.ebeneAuf('beat', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="bs-in"><div class="bs-kopf"><div class="bs-plaetze"></div><div class="bs-wahl"><p class="bs-frage">Wofür ist dein Beat?</p><div class="bs-stimmung">' + Object.entries(STIMMUNGEN).map(([id, x]) => '<button type="button" data-s="' + id + '">' + x.sy + ' ' + x.name + '</button>').join('') + '</div><p class="bs-satz"></p></div></div><div class="p3-frei"></div><div class="bs-tafel"><div class="bs-gitter">' + SPUREN.map(([name, f], s) => '<div class="bs-spur" style="--f:' + f + '"><button type="button" class="bs-name" data-p="' + s + '">' + (name || '♪') + '</button>' + Array.from({ length: N }, (_, i) => '<i data-z="' + s + '-' + i + '" class="' + (i > 7 ? 'h1' : 'h0') + (i % 4 === 0 ? ' v' : '') + '"></i>').join('') + '</div>').join('') + '</div>' +
      '<div class="bs-haelfte"><button type="button" data-h="0">Feld 1 bis 8</button><button type="button" data-h="1">Feld 9 bis 16</button></div>' +
      '<div class="bs-leiste"><button type="button" class="bs-play" data-a="play"></button><span class="bs-tempo"><button type="button" data-t="-4" aria-label="langsamer">−</button><b></b><button type="button" data-t="4" aria-label="schneller">+</button></span>' +
      '<button type="button" data-a="idee">💡 Andere Idee</button><button type="button" data-a="leer">Leeren</button><button type="button" data-a="undo">↩ Zurück</button><button type="button" class="bs-hof" data-a="hof"></button><button type="button" class="bs-show" data-a="show">🎬 Show ansehen</button></div></div><div class="bs-ende"><button type="button" data-a="show">Zurück zum Bauen</button></div></div>');
    const P3 = platz.auf({ karte: k, ort: CLUB, licht: [0.25, 0.22, 0.12, 0.5] }), B3 = clubBuehne(P3, { person, farben: SPUREN.map((x) => x[1]) }); B3.setze(b); P3.bild = (dt, t) => { B3.an(sp.an()); B3.bild(dt, t, sp.schritt()); };
    const $ = (q) => k.querySelector(q), $$ = (q) => [...k.querySelectorAll(q)], zellen = $$('[data-z]').reduce((o, e) => { const [s, i] = e.dataset.z.split('-').map(Number); (o[s] = o[s] || [])[i] = e; return o; }, []);
    const merken = () => { zurueck.push(JSON.stringify(b)); if (zurueck.length > 40) zurueck.shift(); };
    function zeig() {
      B3.setze(b); zellen.forEach((z, s) => z.forEach((e, i) => e.classList.toggle('an', !!(b.m[s] & (1 << i)))));
      $('.bs-plaetze').innerHTML = B.liste.map((x, i) => '<button type="button" data-b="' + i + '" class="' + (i === B.platz ? 'an' : '') + '">Beat ' + (i + 1) + ' ' + STIMMUNGEN[x.a].sy + (B.hof === i ? ' 💃' : '') + '</button>').join('');
      $$('[data-s]').forEach((e) => e.classList.toggle('an', e.dataset.s === b.a)); $('.bs-satz').textContent = STIMMUNGEN[b.a].satz; $('.bs-tempo b').textContent = b.bpm;
      $('.bs-play').textContent = sp.an() ? '⏸ Stopp' : '▶ Abspielen'; $('[data-a="undo"]').disabled = !zurueck.length; $('.bs-gitter').dataset.h = haelfte; $$('[data-h]').forEach((e) => e.classList && e.matches('button') && e.classList.toggle('an', +e.dataset.h === haelfte));
      $('.bs-hof').textContent = B.hof === B.platz ? '✓ Läuft auf der Tanzfläche' : '💃 Auf die Tanzfläche'; $('.bs-hof').classList.toggle('an', B.hof === B.platz);
    }
    const setze = (x) => { b = B.liste[B.platz] = x; sp.setBeat(b); sichern(); zeig(); };
    // Malen: Finger ziehen setzt oder löscht mehrere Felder
    let malt = null; const g = $('.bs-gitter');
    const feld = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.dataset && el.dataset.z ? el : null; };
    const male = (el) => { const [s, i] = el.dataset.z.split('-').map(Number), bit = 1 << i; if (!!(b.m[s] & bit) === malt) return; b.m[s] = malt ? b.m[s] | bit : b.m[s] & ~bit; el.classList.toggle('an', malt); if (malt && !sp.an()) sp.probe(s); };
    g.addEventListener('pointerdown', (e) => { const p = e.target.closest('[data-p]'); if (p) { sp.probe(+p.dataset.p); return; } const el = feld(e); if (!el) return; e.preventDefault(); merken(); const [s, i] = el.dataset.z.split('-').map(Number); malt = !(b.m[s] & (1 << i)); male(el); });
    const zieh = (e) => { if (malt === null) return; const el = feld(e); if (el) male(el); }, los = () => { if (malt !== null) { malt = null; sichern(); zeig(); } };
    g.addEventListener('pointermove', zieh); addEventListener('pointerup', los); addEventListener('pointercancel', los);
    const play = () => { if (sp.an()) sp.stop(false); else sp.start(); zeig(); };
    const taste = (e) => { if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); play(); } }; addEventListener('keydown', taste, true);
    function zu() { cancelAnimationFrame(raf); B3.ende(); P3.zu(); sp.stop(); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); removeEventListener('keydown', taste, true); if (mb) mb.gain.setTargetAtTime(mbAlt, audio.context.currentTime, 0.4); sichern(); fertig(B); }
    k.addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
      if (d.a === 'zu') { ui.ebeneZu(); return; }
      if (d.a === 'show') { const v = !$('.bs-in').classList.contains('show'); $('.bs-in').classList.toggle('show', v); B3.show(v); if (v && !sp.an()) play(); }
      else if (d.a === 'play') play();
      else if (d.b !== undefined) { B.platz = +d.b; zurueck = []; b = B.liste[B.platz]; sp.setBeat(b); sichern(); zeig(); }
      else if (d.s) { if (d.s === b.a) return; merken(); nr = 0; setze(idee(d.s)); }   // neue Stimmung: passende Idee zum Weiterbauen
      else if (d.h !== undefined) { haelfte = +d.h; zeig(); }
      else if (d.t) { b.bpm = Math.max(56, Math.min(168, b.bpm + +d.t)); sichern(); zeig(); }
      else if (d.a === 'idee') { merken(); nr++; setze({ ...idee(b.a, nr), bpm: b.bpm }); }
      else if (d.a === 'leer') { merken(); setze({ ...b, m: b.m.map(() => 0) }); }
      else if (d.a === 'undo') { if (zurueck.length) setze(JSON.parse(zurueck.pop())); }
      else if (d.a === 'hof') { B.hof = B.hof === B.platz ? -1 : B.platz; sichern(); ton('pling'); zeig(); if (B.hof >= 0) ui.toast(tanzflaeche() ? '<b>💃 Dein Beat läuft im Hof</b><span>Schalte am Pult der Tanzfläche die Musik an. Andere tanzen mit.</span>' : '<b>💃 Gemerkt</b><span>Bau an der Bautafel vor dem Eingang die Tanzfläche. Dort läuft dann dein Beat.</span>', 'ly-t-ent'); }
    });
    const bild = () => { if (!k.isConnected) { zu(); return; } const s = sp.schritt(); if (s !== alt) { zellen.forEach((z) => { if (alt >= 0) z[alt].classList.remove('j'); if (s >= 0) z[s].classList.add('j'); }); alt = s; } raf = requestAnimationFrame(bild); };
    sp.start(); zeig(); bild(); k.__beat = B3;
  });
}
