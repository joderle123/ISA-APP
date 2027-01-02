// „Am runden Tisch“: eine Gesprächsrunde leiten, ohne selbst zu reden. Reine Rechnung: wer möchte etwas sagen, wer redet, wer wartet, wer gibt auf. Blick = Platznummer, Gesten: nick, bitte, moment.
export const RUNDEN = {
  alle: { sy: '🚌', titel: 'Alle kommen dran', text: 'Sehen, wer etwas sagen möchte.', thema: 'Ausflug planen' },
  viel: { sy: '🛋️', titel: 'Jemand redet viel', text: 'Freundlich bremsen, andere schützen.', thema: 'Gruppenraum einrichten' },
  still: { sy: '🤫', titel: 'Wer fehlt noch?', text: 'Jemand weiß etwas und sagt es nicht.', thema: 'Grillfest planen' },
};
export const KARTEN = {
  alle: [['🚌', 'Der Bus fährt um neun.'], ['🥪', 'Alle bringen etwas zu essen mit.'], ['💶', 'Der Eintritt kostet 12 Euro.'], ['☔', 'Und wenn es regnet?'], ['📷', 'Ich mache die Fotos.']],
  viel: [['🛋️', 'Ein Sofa muss rein, unbedingt!'], ['💶', 'Wir haben 150 Euro.'], ['💡', 'Das Licht ist zu grell.'], ['🔌', 'Steckdosen gibt es nur links.'], ['🚪', 'Das Sofa passt nicht durch die Tür.']],
  still: [['🔥', 'Ich bringe den Grill mit.'], ['🌭', 'Ich hole die Würste.'], ['🎵', 'Ich kümmere mich um die Musik.'], ['🕖', 'Um sieben geht es los.'], ['🚏', 'Um sieben fährt bei mir kein Bus mehr.']],
};
export const REDE = 4, GEDULD = 6.5, WARTEN = 3.4, FENSTER = 2.6, MAX = 90;
export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
export function neueRunde(id, z = Math.random) {
  const sitz = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [sitz[i], sitz[j]] = [sitz[j], sitz[i]]; }
  const zeit = { alle: [1.2, 3, 4.4, 10, 11], viel: [0.8, 4, 9, 14, 19], still: [1.2, 5, 9, 14, 1e9] }[id], leute = [0, 1, 2, 3, 4].map((i) => ({ i, ab: 0, zu: 'ruhig', t: 0, geduld: 0, gesehen: 0, fertig: false, art: 'normal', karte: 0, mal: 0 }));
  sitz.forEach((s, k) => { const p = leute[s]; p.karte = k; p.ab = zeit[k] + (k ? z() * 1.2 : 0); if (id === 'viel' && k === 0) p.art = 'viel'; if (id === 'still' && k === 4) p.art = 'still'; });
  return { id, t: 0, leute, redner: -1, rt: 0, quassel: 0, rein: null, reinNr: 0, still: 0, f: { aufgegeben: 0, unterbrochen: 0, gekappt: 0, abgebrochen: 0, geholt: 0 }, tisch: [], fertig: false, ende: 0, pause: 0 };
}
const wer = (W, art) => W.leute.find((p) => p.art === art), zu = (p, s) => { p.zu = s; p.t = 0; };
function rede(W, p) { W.redner = p.i; W.rt = 0; zu(p, 'redet'); p.ganz = false; }
function aus(W) { W.redner = -1; W.pause = 0.5; }
// Geste in Richtung der Person, die man gerade ansieht
export function geste(W, art, i) {
  const p = W.leute[i], r = W.redner >= 0 ? W.leute[W.redner] : null; if (!p || W.fertig) return [];
  if (art === 'nick') { if (p.zu === 'will') { p.gesehen = 9; return [{ art: 'gesehen', i }]; } if (p.zu === 'zoegert') { p.t += 0.5; return [{ art: 'mut', i }]; } return []; }
  if (art === 'moment') { if (W.rein && W.rein.i === i) { W.rein = null; zu(p, 'ruhig'); p.ab = W.t + 9; return [{ art: 'geschuetzt', i, wen: W.redner }]; } if (r === p) { if (p.ganz) { aus(W); zu(p, 'ruhig'); p.ab = W.t + 999; return [{ art: 'gebremst', i }]; } W.f.gekappt++; aus(W); zu(p, 'ruhig'); p.ab = W.t + 6; return [{ art: 'gekappt', i }]; } if (p.zu === 'zoegert') return stoer(W, p); return []; }
  if (art === 'bitte') { if (r && r !== p) { if (p.zu === 'will') p.gesehen = 9; return [{ art: r.ganz ? 'erstBremsen' : 'gleich', i, wen: r.i }]; } if (r === p) return []; const s = W.leute.find((q) => q.zu === 'zoegert'); if (s && s !== p) { const E = stoer(W, s); return E.concat(geste(W, 'bitte', i)); } if (p.zu === 'zoegert') return []; if (p.fertig) return [{ art: 'nichts', i }]; if (p.art === 'still') { if (p.ab < 1e8 && W.t < p.ab) return [{ art: 'nichts', i }]; zu(p, 'zoegert'); return [{ art: 'zoegert', i }]; } if (p.zu === 'will') { rede(W, p); return [{ art: 'dran', i }]; } return [{ art: 'nichts', i }]; }
  return [];
}
function stoer(W, p) { W.f.abgebrochen++; zu(p, 'ruhig'); p.ab = W.t + 4; return [{ art: 'abgebrochen', i: p.i }]; }
export function schritt(W, blick, dt) {
  const E = []; if (W.fertig) return E; W.t += dt; W.pause = Math.max(0, W.pause - dt);
  const V = wer(W, 'viel'); if (V && V.zu === 'ruhig' && !V.fertig && W.t > V.ab && W.redner < 0) { rede(W, V); E.push({ art: 'dran', i: V.i }); }
  for (const p of W.leute) { p.t += dt; if (p.fertig) continue;
    if (p.zu === 'ruhig' && p.art === 'normal' && W.t > p.ab) { zu(p, 'will'); p.geduld = GEDULD + p.mal * 5; E.push({ art: 'will', i: p.i }); }
    if (p.zu === 'will') { if (p.gesehen > 0) p.gesehen -= dt; else if (W.rein === null) p.geduld -= dt * (W.redner >= 0 && !W.leute[W.redner].ganz ? 0.7 : 1); if (p.geduld <= 0) { zu(p, 'aufgegeben'); p.mal++; W.f.aufgegeben++; E.push({ art: 'aufgegeben', i: p.i }); } }
    if (p.zu === 'aufgegeben' && p.t > 9) { zu(p, 'ruhig'); p.ab = W.t; }
    if (p.zu === 'zoegert') { if (blick !== p.i) { p.weg = (p.weg || 0) + dt; if (p.weg > 0.9) { p.weg = 0; E.push(...stoer(W, p)); continue; } } else p.weg = 0; if (p.t > WARTEN) { rede(W, p); W.f.geholt++; E.push({ art: 'traut', i: p.i }); } } }
  if (W.redner >= 0) { const r = W.leute[W.redner]; if (!W.rein) W.rt += dt;
    if (V && !r.ganz && r !== V && V.fertig && !W.rein && W.rt > 1.3 && W.t > W.sperr0 && [1, 3, 4].includes(W.tisch.length) && W.reinNr < W.tisch.length) { W.reinNr = W.tisch.length; W.rein = { i: V.i, t: 0 }; zu(V, 'rein'); E.push({ art: 'rein', i: V.i, wen: r.i }); }
    if (W.rein) { W.rein.t += dt; if (W.rein.t > FENSTER) { W.f.unterbrochen++; E.push({ art: 'unterbrochen', i: W.rein.i, wen: r.i }); zu(r, 'aufgegeben'); r.mal++; r.t = 4; const v = W.leute[W.rein.i]; W.rein = null; W.redner = v.i; W.rt = 0; v.zu = 'redet'; v.ganz = true; } }
    else if (!r.ganz && W.rt >= REDE) { r.ganz = true; if (!r.fertig) { r.fertig = true; W.tisch.push(r.i); E.push({ art: 'karte', i: r.i, k: r.karte }); } if (r.art !== 'viel') { aus(W); zu(r, 'ruhig'); E.push({ art: 'ausgeredet', i: r.i }); } }
    else if (r.ganz) { W.quassel += dt; } }
  if (W.sperr0 === undefined) W.sperr0 = 0;
  if (W.leute.every((p) => p.fertig) && W.redner < 0) { W.ende += dt; if (W.ende > 1.6) W.fertig = true; } if (W.leute.every((p) => p.fertig) && W.redner >= 0 && W.quassel > 25) aus(W); if (W.t > MAX) W.fertig = true;
  return E;
}
// kleine Zeichen der stillen Person: schaut kurz her, sobald niemand redet
export const zeichen = (W, p) => p.art === 'still' && !p.fertig && p.zu === 'ruhig' && (W.t % 6) < 1.5 && W.t > 3;
export function punkte(W) { const f = W.f, alle = W.tisch.length === 5; if (W.id === 'alle') return [f.aufgegeben === 0, f.gekappt === 0, alle]; if (W.id === 'viel') return [f.unterbrochen === 0, f.gekappt === 0 && W.quassel < 7, alle && f.aufgegeben <= 1]; const s = wer(W, 'still'); return [s.fertig, f.abgebrochen === 0, alle && f.gekappt === 0]; }
