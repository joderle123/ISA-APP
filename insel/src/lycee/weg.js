// 🧭 „Weg erklären“: Jemand fragt nach dem Weg und läuft genau so, wie man es sagt. Lernsinn: Wegbeschreibung auf Französisch (première, deuxième, à gauche),
// links und rechts aus der Sicht der anderen Person, Stadtplan lesen, fremde Erwachsene mit „vous“ ansprechen.
import { W, ZIELE, laufe, nenne, wegSatz } from './weg-daten.js';
import { stadtBuehne, STADT } from './weg-3d.js';
import { vorOrt } from './vorort.js';
export function wegSpiel({ ui, a, sp, vib = () => {}, platz, klang, holeKunde }) {
  const T = W[sp], O = vorOrt({ ui, name: 'weg', sp, platz, ort: STADT, licht: [0.75, 0.35, 0.3, 2.2], zettel: ['Zwei Leute suchen etwas', 'Der gelbe Pfeil zeigt, wohin sie schauen'], klang }), B = stadtBuehne(O.P3, holeKunde, klang, O.inn), chip = O.chip;
  const neu = () => ({ gruss: false, du: 0, art: null, schritte: [], puis: false, da: null }), R = { a, nr: 0, s: null, b: neu(), phase: 'warten', erst: true, los: [0, 0], gruss: [false, false], du: false, falsch: [] }, LEUTE = [4, 3], mann = () => a.leute[R.nr];
  O.inn.classList.add('wg-spiel'); B.namen(Object.fromEntries(Object.keys(ZIELE).map((h) => [h, T.ziel[h]]))); O.redet = (v) => B.redet(v); O.P3.bild = (dt, t) => B.bild(dt, t);
  const fertigSatz = () => !!R.b.da;
  function bau() { if (O.warte || R.phase !== 'sagen') return O.zeige({}); const b = R.b, n = b.schritte, l = n[n.length - 1], ganz = (t, x) => chip(t, x); let c = '';
    if (!b.art) c = (b.gruss || !R.erst ? '' : ganz(T.gruss + '.', 'data-gruss="1"')) + T.nimm.map((t, i) => ganz(t + ' …', 'data-nimm="' + i + '"')).join('') + T.gerade.map((t, i) => ganz(t, 'data-gerade="' + i + '"')).join('');
    else if (!b.da) { if (b.art === 'nimm' && (!n.length || b.puis)) c = T.rue.map((t, i) => ganz(t, 'data-rue="' + (i + 1) + '"')).join(''); else if (b.art === 'nimm' && !l.s) c = ['l', 'r'].map((s) => ganz(T.seite[s], 'data-seite="' + s + '"')).join(''); else c = (b.art === 'nimm' && n.length < 3 ? ganz(T.puis + ' …', 'data-puis="1"') : '') + ['l', 'r'].map((s) => ganz((T.da[b.du] || T.da[0])[s], 'data-da="' + s + '"')).join(''); }
    O.zeige({ satz: wegSatz(b, sp), luecke: !fertigSatz(), weg: b.gruss || !!b.art, chips: c, knopf: ['Sagen', 'sag', !fertigSatz()] }); }
  function kommt() { const m = mann(); R.s = { ...m.start }; R.b = neu(); R.erst = true; R.phase = 'warten'; bau(); B.ueberblick(true); B.person(LEUTE[R.nr], R.s, () => setTimeout(() => { if (!O.k.isConnected) return; O.sagt(T.frage(T.ziel[m.ziel])); R.phase = 'sagen'; bau(); }, 500)); }
  function sagen() { const b = R.b, t = wegSatz(b, sp), e = laufe(R.s, b.schritte, b.da), m = mann(); if (R.erst) R.gruss[R.nr] = b.gruss; if (b.du) R.du = true; R.los[R.nr]++; R.phase = 'laufen'; O.ich(t, () => { O.zeige({}); O.sagt(T.los, () => { O.stumm(); B.laeuft(e.weg, () => an(e, m)); }); }); }
  function an(e, m) { R.b = neu(); R.erst = false; R.s = e.ende;
    if (e.haus === m.ziel) { vib(25); klang.eins('super'); B.zum(e.haus); B.froh(); R.phase = 'danke'; O.sagt(T.hier); return O.zeige({ chips: chip(T.bitte, 'data-bitte="1"') + chip(T.tschuess, 'data-bitte="2"') }); }
    klang.eins('tick'); R.falsch.push(e.haus || 'ende'); B.ratlos(); O.sagt(e.haus ? T.falsch(nenne(e.haus, sp)) : T.zuEnde, () => {}); setTimeout(() => { if (!O.k.isConnected) return; B.steht(R.s); B.ueberblick(true); R.phase = 'sagen'; bau(); }, 1700); }
  function weiter() { if (R.nr === 0) { R.nr = 1; return kommt(); } R.phase = 'ende'; O.erg = { art: 'weg', los: R.los, gruss: R.gruss.every(Boolean), du: R.du, falsch: R.falsch, ziele: a.leute.map((x) => x.ziel) }; setTimeout(() => ui.ebeneZu(), 500); }
  O.klick((d) => { const b = R.b, n = b.schritte;
    if (d.bitte) return O.ich(d.bitte === '1' ? T.bitte : T.tschuess, weiter); if (R.phase !== 'sagen') return;
    if (d.gruss) b.gruss = true; else if (d.nimm) { b.art = 'nimm'; b.du = +d.nimm; } else if (d.gerade) { b.art = 'gerade'; b.du = +d.gerade; } else if (d.rue) { n.push({ n: +d.rue, s: null }); b.puis = false; } else if (d.seite) n[n.length - 1].s = d.seite; else if (d.puis) b.puis = true; else if (d.da) b.da = d.da;
    else if (d.a === 'zurueck') { const l = n[n.length - 1]; if (b.da) b.da = null; else if (b.puis) b.puis = false; else if (l && l.s) l.s = null; else if (l) { n.pop(); b.puis = n.length > 0; } else if (b.art) { b.art = null; b.du = 0; } else b.gruss = false; }
    else if (d.a === 'sag') return sagen(); bau(); });
  if (/[?&]test/.test(location.search)) window.WEG = { R, O, B }; kommt(); return O.fertig(() => B.ende());
}
