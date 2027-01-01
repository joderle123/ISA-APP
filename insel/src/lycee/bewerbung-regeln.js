// „Das Gespräch“: Regeln ohne Grafik. Nichts zum Ankreuzen: Gezählt wird, wie man ankommt, zuhört, sitzt und spricht.
// Der eigene Körper macht mit der Zeit von selbst etwas (zusammensinken, trommeln); wer es merkt, richtet sich auf. Jeder Ort braucht eine andere Stimme.
const k01 = (x) => Math.max(0, Math.min(1, x));
// laut: so laut muss es hier sein (0…1) · hand: wird die Hand gegeben? · fakt: diese Auskunft fällt im Gespräch (zufällig eine von dreien)
export const ORTE = {
  garage: { sy: '🔧', titel: 'Garage', text: 'Nebenan läuft ein Motor.', laut: [0.56, 0.95], hand: 1, wer: 1, hallo: 'Ah, guten Tag.| Kommen Sie rein!',
    info: 'Man steht hier viel.| Und abends sind die Hände schwarz.' },
  hotel: { sy: '🏨', titel: 'Hotel', text: 'Eine ruhige Rezeption, Gäste in der Nähe.', laut: [0.3, 0.64], hand: 1, wer: 4, hallo: 'Guten Tag.| Kommen Sie bitte herein.',
    info: 'Bei uns sind Gäste aus der ganzen Welt.| Man ist viel auf den Beinen.' },
  creche: { sy: '🧸', titel: 'Crèche', text: 'Nebenan schlafen Kinder.', laut: [0.1, 0.4], hand: 0, wer: 8, hallo: 'Hallo.| Kommen Sie rein, ich habe gerade keine Hand frei.',
    info: 'Die Kinder brauchen Zeit, bis sie jemanden kennen.| Man sitzt viel auf dem Boden.' },
};
export const FAKTEN = { zeit: ['Der Tag fängt um halb acht an.', 'Wann fängt der Tag an?', 'Wie gesagt, um halb acht.'], kleid: ['Arbeitskleidung bekommen Sie von uns.', 'Was soll ich anziehen?', 'Wie gesagt, die Kleidung bekommen Sie von uns.'], wer: ['Am ersten Tag zeigt Ihnen Sami alles.', 'Wer zeigt mir am Anfang alles?', 'Wie gesagt, Sami zeigt Ihnen alles.'] };
export const NEU = { zeit: 'Gute Frage.| Um halb acht.', kleid: 'Gute Frage.| Die Kleidung bekommen Sie von uns.', wer: 'Gute Frage.| Sami zeigt Ihnen alles.' };
// Eigene Beispiele: was ich gemacht habe · was ich tue, wenn es nicht klappt
export const KANN = {
  rad: ['🚲', 'Ein Fahrrad repariert', 'Ich habe mein Fahrrad selbst repariert.| Die Kette und die Bremse.', 'Die Bremse ging zuerst nicht.| Dann habe ich jemanden gefragt und es noch einmal gemacht.'],
  kinder: ['👶', 'Auf Kinder aufgepasst', 'Ich passe oft auf jüngere Kinder auf.| Ich koche und spiele mit ihnen.', 'Einmal hat ein Kind nur geweint.| Ich bin ruhig geblieben und habe mich dazugesetzt.'],
  kochen: ['🍳', 'Für andere gekocht', 'Ich koche einmal in der Woche.| Für fünf Personen.', 'Einmal war alles angebrannt.| Ich habe neu angefangen, es gab später Essen.'],
  team: ['⚽', 'In einem Team gespielt', 'Ich bin seit drei Jahren im Team.| Ich komme zu jedem Training.', 'Wir haben oft verloren.| Ich bin trotzdem hingegangen.'],
  tier: ['🐕', 'Ein Tier versorgt', 'Ich gehe jeden Morgen mit dem Hund raus.| Auch wenn es regnet.', 'Der Hund ist einmal weggelaufen.| Ich habe gesucht und sofort angerufen.'],
  pc: ['💻', 'Am Computer geholfen', 'Ich helfe anderen, wenn das Handy spinnt.| Meistens finde ich den Fehler.', 'Manchmal weiß ich es auch nicht.| Dann suche ich, bis ich etwas finde.'],
  umzug: ['📦', 'Beim Umzug geholfen', 'Ich habe beim Umzug geholfen.| Den ganzen Tag Kisten getragen.', 'Der Schrank passte nicht durch die Tür.| Wir haben ihn auseinandergebaut.'],
  haus: ['🧹', 'Im Haushalt angepackt', 'Ich mache zu Hause die Wäsche.| Jede Woche.', 'Einmal war alles rosa.| Seitdem trenne ich die Farben.'],
};
export const teile = (s) => s.split('|').map((t) => t.trim()), worte = (s) => teile(s).flatMap((t, i) => t.split(/\s+/).map((w, j) => ({ w, teil: i, erst: j === 0 })));
const LESE = 2.7;   // Wörter in der Sekunde, wenn die andere Person spricht
export function neuesGespraech(ort, kann, z = Math.random) {
  const O = ORTE[ort], fk = Object.keys(FAKTEN), fakt = fk[Math.floor(z() * 3)], K = kann.map((id) => KANN[id]);
  const S = [ { sie: 'Schön, dass Sie da sind.| Erzählen Sie mal:| Was haben Sie schon selbst gemacht?' }, { du: K[0][2] }, { sie: 'Aha, gut.| ' + O.info + '| ' + FAKTEN[fakt][0] + '| Und wenn bei Ihnen etwas nicht klappt?', buzz: 1 }, { du: K[1][3], stoer: 1 }, { sie: 'Verstehe.| Am Anfang schauen Sie viel zu.| Später machen Sie Dinge allein.| Was können Sie noch?' }, { du: K[2][2] }, { sie: 'Gut.| Haben Sie noch eine Frage an mich?' }, { frage: 1 } ];
  return { ort, O, S, fakt, t: 0, phase: 'tuer', warte: 3.2 + z() * 3.6, nr: -1, wort: 0, pause: 0, seit: 0, sack: 0, zappel: 0, zapT: 9 + z() * 4, blick: true, sieSchaut: false, stoer: 0, stoerDa: 0, buzz: 0, buzzT: 2.2 + z() * 1.5, nickT: 9, fenster: 9, wieder: 0, fertig: false, erg: null,
    m: { gestoert: 0, hand: null, handZeit: 0, frueh: 0, gBlick: 0, gZeit: 0, hoer: 0, hoerBlick: 0, nick: 0, nickZuviel: 0, pausen: 0, sack: 0, zap: 0, sitz: 0, wort: 0, gut: 0, leise: 0, laut: 0, hetz: 0, sprich: 0, sprichBlick: 0, rein: 0, buzz: 0, doppelt: 0, stoer: 0 }, log: [], rec: [] };
}
const merk = (Z, art, gut) => { Z.log.push({ t: Z.t, art, gut: !!gut }); };
// e: { x (Abstand zur Tür 0…1), spricht, laut, tempo } · gibt Ereignisse zurück: 'hallo', 'hand', 'platz', 'satz', 'wort<n>', 'teil', 'stoer', 'stoerweg', 'buzz', 'buzzweg', 'wiebitte', 'frage', 'ende'
export function schritt(Z, e, dt) {
  const aus = [], m = Z.m; Z.t += dt; Z.seit += dt; Z.nickT += dt; Z.fenster += dt; if (Z.fertig) return aus;
  const istSie = Z.phase === 'sie', istDu = Z.phase === 'du';
  if (Z.phase === 'tuer') { Z.warte -= dt; if (e.x > 0.16 && Z.warte > 0 && !m.gestoert) { m.gestoert = 1; merk(Z, 'gestoert'); Z.warte = Math.min(Z.warte, 0.8); } if (Z.warte <= 0) { if (!m.gestoert) merk(Z, 'gewartet', 1); Z.phase = 'rein'; Z.seit = 0; Z.sieSchaut = true; aus.push('hallo'); } return aus; }
  if (Z.phase === 'rein') { if (e.x > 0.9 && Z.seit > 1.6) { Z.seit = 0; if (Z.O.hand) { Z.phase = 'hand'; aus.push('hand'); } else { m.hand = 'keine'; Z.phase = 'stehen'; Z.platzIn = 2; } } return aus; }
  if (Z.phase === 'hand') { m.gZeit += dt; if (Z.blick) m.gBlick += dt; if (e.haelt) { m.handZeit += dt; if (m.handZeit > 3.4) handAb(Z); } else if (m.handZeit > 0) handAb(Z); else if (Z.seit > 5.5) { m.hand = 'nein'; merk(Z, 'handnein'); weiterHand(Z); } return aus; }
  if (Z.phase === 'stehen') { Z.platzIn -= dt; if (e.setzt && Z.platzIn > 0 && !m.frueh) { m.frueh = 1; merk(Z, 'frueh'); Z.platzIn = 0; } if (Z.platzIn <= 0) { Z.phase = 'platz'; Z.seit = 0; aus.push('platz'); } return aus; }
  if (Z.phase === 'platz') return aus;   // wartet auf sitz(Z)
  // ---- Am Tisch: der Körper sinkt langsam zusammen, die Hände werden unruhig
  m.sitz += dt; Z.sack = k01(Z.sack + dt / 24); if (Z.sack > 0.55) { m.sack += dt; if (!Z.sackM) { Z.sackM = 1; merk(Z, 'sack'); } } else Z.sackM = 0;
  Z.zapT -= dt; if (Z.zapT <= 0 && !Z.zappel) { Z.zappel = 1; Z.zapSeit = 0; aus.push('zappel'); } if (Z.zappel) { Z.zapSeit += dt; if (Z.zapSeit > 2.2) { m.zap += dt; if (!Z.zapM) { Z.zapM = 1; merk(Z, 'zappel'); } } }
  if (Z.buzz > 0) { Z.buzz -= dt; if (Z.buzz <= 0) { m.buzz = -1; merk(Z, 'buzz'); aus.push('buzzweg'); } }
  if (istSie) {
    m.hoer += dt; if (Z.blick) m.hoerBlick += dt; Z.weg = Z.blick ? 0 : (Z.weg || 0) + dt; if (Z.weg > 4 && !Z.wegM) { Z.wegM = 1; merk(Z, 'weg'); } if (Z.blick) Z.wegM = 0; if (e.spricht && Z.wort < Z.w.length - 1) { m.rein += dt; if (m.rein > 0.5 && !Z.reinM) { Z.reinM = 1; merk(Z, 'rein'); } }
    const s = Z.S[Z.nr]; if (s.buzz && !Z.buzzDa) { Z.buzzT -= dt; if (Z.buzzT <= 0) { Z.buzzDa = 1; Z.buzz = 4.2; aus.push('buzz'); } }
    if (Z.pause > 0) { Z.pause -= dt; return aus; } const alt = Math.floor(Z.wort); Z.wort += LESE * dt; const neu = Math.floor(Z.wort); if (neu !== alt) { aus.push('wort'); const a = Z.w[alt], b = Z.w[neu]; if (!b) { m.pausen++; Z.fenster = 0; if (Z.nickT < 0.5) nickGut(Z); weiter(Z, aus); } else if (b.teil !== a.teil) { m.pausen++; Z.fenster = 0; if (Z.nickT < 0.5) nickGut(Z); Z.pause = 1.05; aus.push('teil'); } } return aus; }
  if (istDu) {
    const s = Z.S[Z.nr]; if (Z.stoer > 0) { Z.stoer -= dt; if (Z.stoer <= 0) { Z.sieSchaut = true; aus.push('stoerweg'); if (!Z.verloren) merk(Z, 'gewartet2', 1); } }
    if (!e.spricht) return aus; if (Z.pause > 0) { Z.pause -= dt; return aus; } m.sprich += dt; if (Z.blick) m.sprichBlick += dt; const alt = Math.floor(Z.wort); Z.wort += (1.3 + e.tempo * 3.9) * dt; const neu = Math.floor(Z.wort);
    if (neu !== alt) { const x = Z.O.laut, [lo, hi] = x, art = Z.stoer > 0 ? 'stoer' : e.laut < lo - 0.03 ? 'leise' : e.laut > hi + 0.03 ? 'laut' : 'gut'; m.wort++; if (art === 'gut') m.gut++; else m[art]++; if (e.tempo > 0.66) m.hetz++; Z.diese[art] = (Z.diese[art] || 0) + 1; if (art === 'stoer') Z.verloren = (Z.verloren || 0) + 1; aus.push('wort' + alt); const b = Z.w[neu], a = Z.w[alt];
      if (b && b.teil !== a.teil) { Z.pause = 0.3; if (s.stoer && !Z.stoerDa) { Z.stoerDa = 1; Z.stoer = 3.6; Z.sieSchaut = false; Z.verloren = 0; aus.push('stoer'); } }
      if (!b) { const schlecht = ((Z.diese.leise || 0) + (Z.diese.stoer || 0)) / Z.w.length; if (schlecht > 0.34 && !Z.wieder) { Z.wieder = 1; Z.wort = 0; merk(Z, Z.diese.stoer > (Z.diese.leise || 0) ? 'inslaerm' : 'leise'); Z.diese = {}; Z.pause = 0; aus.push('wiebitte'); return aus; } const x2 = Z.diese; if ((x2.laut || 0) > Z.w.length * 0.4) merk(Z, 'laut'); else if ((x2.gut || 0) > Z.w.length * 0.8) merk(Z, e.tempo > 0.66 ? 'hetz' : 'klar', e.tempo <= 0.66); weiter(Z, aus); } } return aus; }
  return aus;
}
function handAb(Z) { const h = Z.m.handZeit; Z.m.hand = h < 0.45 ? 'kurz' : h > 2.7 ? 'lang' : 'gut'; merk(Z, 'hand' + Z.m.hand, Z.m.hand === 'gut'); weiterHand(Z); }
function weiterHand(Z) { Z.phase = 'stehen'; Z.seit = 0; Z.platzIn = 1.9; }
function nickGut(Z) { Z.fenster = 9; Z.m.nick++; if (Z.m.nick === 2) merk(Z, 'nick', 1); }
function weiter(Z, aus) { Z.nr++; const s = Z.S[Z.nr]; Z.seit = 0; Z.wort = 0; Z.wieder = 0; Z.diese = {}; Z.sieSchaut = true; Z.stoer = 0; if (!s) { Z.fertig = true; Z.erg = bewerte(Z); aus.push('ende'); return; } if (s.frage) { Z.phase = 'frage'; aus.push('frage'); return; } Z.phase = s.sie ? 'sie' : 'du'; Z.w = worte(s.sie || s.du); Z.pause = s.sie ? 0.5 : 0; aus.push('satz'); }
export function sitz(Z) { const a = []; weiter(Z, a); return a; }
export function nicken(Z) { if (Z.phase === 'hand') { Z.nickT = 0; if (!Z.m.handZeit) { Z.m.hand = 'nick'; merk(Z, 'handnick', 1); weiterHand(Z); } return; } if (Z.nickT < 0.55) Z.m.nickZuviel++; Z.nickT = 0; if (Z.phase === 'sie' && Z.fenster < 1.25) nickGut(Z); }
export function aufrichten(Z) { Z.sack = 0; }
export function ruhig(Z, z = Math.random) { if (!Z.zappel) return; Z.zappel = 0; Z.zapM = 0; Z.zapT = 11 + z() * 8; }
export function stumm(Z) { if (Z.buzz > 0) { Z.buzz = 0; Z.m.buzz = 1; merk(Z, 'stumm', 1); } }
// Rückfrage: Wer zugehört hat, fragt nichts, was schon gesagt wurde. Danach kommt die Antwort und der Schluss.
export function fragt(Z, id) { const doppelt = id === Z.fakt; Z.m.doppelt = doppelt ? 1 : 0; merk(Z, doppelt ? 'doppelt' : 'frage', !doppelt); Z.S.splice(Z.nr, 1, { du: FAKTEN[id][1] }, { sie: (doppelt ? FAKTEN[id][2] : NEU[id]) + '| Vielen Dank für das Gespräch.' }); Z.nr--; const a = []; weiter(Z, a); return a; }
export function bewerte(Z) {
  const m = Z.m, kurve = (x, a, b) => k01((x - a) / (b - a)); const ankommen = k01(1 - m.gestoert * 0.45 - ({ gut: 0, keine: 0, nick: 0, kurz: 0.2, lang: 0.2, nein: 0.4 }[m.hand] || 0) - m.frueh * 0.25 - (m.gZeit > 0.3 && m.gBlick / m.gZeit < 0.5 ? 0.2 : 0));
  const zuhoeren = k01(0.55 * kurve(m.hoerBlick / Math.max(1, m.hoer), 0.2, 0.7) + 0.3 * kurve(m.nick, 0, 4) + 0.15 - (m.buzz < 0 ? 0.15 : 0) - Math.min(0.3, m.rein * 0.12) - m.doppelt * 0.2 - Math.min(0.2, m.nickZuviel * 0.04));
  const koerper = k01(1 - 1.3 * m.sack / Math.max(1, m.sitz) - 1.1 * m.zap / Math.max(1, m.sitz)), stimme = k01(0.7 * kurve(m.gut / Math.max(1, m.wort), 0.25, 0.85) + 0.15 * (1 - kurve(m.hetz / Math.max(1, m.wort), 0.2, 0.7)) - 0.25 * kurve(m.hetz / Math.max(1, m.wort), 0.5, 1) + 0.15 * kurve(m.sprichBlick / Math.max(1, m.sprich), 0.1, 0.5));
  const w = { ankommen, zuhoeren, koerper, stimme }, g = (ankommen + zuhoeren + koerper + stimme) / 4, t = Math.min(...Object.values(w)); return { w, g, sterne: g >= 0.8 && t >= 0.55 ? 3 : g >= 0.6 ? 2 : 1 };
}
