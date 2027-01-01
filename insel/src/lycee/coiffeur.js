// ✂️ „Coiffeur“: ein Foto zeigt den Schnitt, bestellt wird mit eigenen Worten. Geschnitten wird, was gesagt wurde.
// Lernsinn: einen Wunsch genau sagen, Nachfragen verstehen, vor dem Schnitt hinschauen und rechtzeitig „un peu plus long“ sagen, Preis nach Gehör.
import { COIF, LAENGE, coifSatz, daneben } from './vorort-daten.js';
import { coiffeurBuehne, COIFFEUR } from './coiffeur-3d.js';
import { haarForm } from './coiffeur-haar.js';
import { vorOrt } from './vorort.js';
export const coiffeurZettel = (a) => ['So wie auf dem Foto', a.waschen ? 'Mit Waschen' : 'Höchstens 25 €'];
export function coiffeurSpiel({ ui, a, sp, vib = () => {}, platz, klang, holeKunde, holeGast }) {
  const T = COIF[sp], O = vorOrt({ ui, name: 'coiffeur', sp, platz, ort: COIFFEUR, zettel: coiffeurZettel(a), klang }), B = coiffeurBuehne(O.P3, holeGast, holeKunde, klang, { soll: haarForm(a.laenge, a.extra) }), chip = O.chip;
  const R = { a, phase: 'wunsch', b: {}, laenge: null, extra: null, waschen: null, kamm: null, panne: a.panne, gezeigt: 0, korrigiert: 0, nach: 0 }; let mass = '', start = false;
  O.q('.be-zettel').classList.add('co-zettel'); O.q('.be-zettel').insertAdjacentHTML('afterbegin', '<button type="button" class="co-foto" data-foto="1" aria-label="Foto groß"><img alt="Foto der Wunschfrisur"></button>');
  B.fertigFoto = (u) => { const i = O.q('.co-foto img'); if (i && u) i.src = u; };
  O.redet = (v) => B.redet(v);
  O.P3.bild = (dt, t) => { B.bild(dt, t); const m = innerWidth + 'x' + innerHeight + R.nah; if (m !== mass) { B.kamera(mass ? 0.7 : 0.01); mass = m; } if (!start && B.da() && B.foto() !== null) { start = true; setTimeout(() => { if (O.k.isConnected) O.sagt(T.frage); }, 700); } };
  function bau() { if (O.warte) return; const p = R.phase, b = R.b;
    if (p === 'wunsch') { const c = !b.verb ? (b.gruss ? '' : chip(T.gruss + ',', 'data-gruss="1"')) + T.verb.map((v, i) => chip(b.gruss ? v : v[0].toUpperCase() + v.slice(1), 'data-verb="' + i + '"')).join('') : !b.was ? LAENGE.map((l) => chip(T.was[l], 'data-was="' + l + '"')).join('') : b.bitte ? '' : chip('…, ' + T.bitte, 'data-bitte="1"'); return O.zeige({ satz: coifSatz(b, sp), luecke: !b.was, weg: !!(b.gruss || b.verb), chips: c, knopf: ['Sagen', 'sag', !b.was] }); }
    if (p === 'extra') return O.zeige({ chips: (R.laenge === 'kurz' ? T.seitenA : T.ponyA).map((t, i) => chip(t, 'data-ex="' + i + '"')).join('') });
    if (p === 'waschen') return O.zeige({ chips: T.waschenA.map((t, i) => chip(t, 'data-wa="' + i + '"')).join('') });
    if (p === 'kamm') return O.zeige({ chips: chip(T.ja, 'data-ka="ja"') + chip(T.laenger, 'data-ka="laenger"') + chip(T.kuerzer, 'data-ka="kuerzer"') });
    if (p === 'spiegel') return O.zeige({ chips: chip(T.danke, 'data-sp="ja"') + (R.laenge === 'kurz' ? '' : chip(T.kuerzer, 'data-sp="kuerzer"')) + chip(T.laenger, 'data-sp="laenger"') });
    return O.zeige({}); }
  const frage = (p, t, vor = '') => { R.phase = p; bau(); O.sagt(vor + t); };
  function sagen() { const b = R.b, t = coifSatz(b, sp) + (sp === 'en' && b.verb === T.verb[1] ? '?' : '.'); R.gruss = !!b.gruss; R.bitte = !!b.bitte; R.will = b.verb === T.verb[2]; R.laenge = R.gesagt = b.was; O.ich(t, () => { B.nicken(); klang.eins('gut'); frage('extra', b.was === 'kurz' ? T.seiten : T.pony, (b.gruss ? '' : T.nurGruss + ' ') + T.aha[b.was] + ' '); }); }
  // Vor dem Schnitt zeigt der Kamm die Stelle. Manchmal sitzt er eine Stufe daneben: hinschauen und etwas sagen.
  function zeigen(stufe, t) { R.kamm = stufe; R.gezeigt++; B.zeigt(stufe); frage('kamm', t); }
  function kammFrage() { const s = R.panne ? daneben(R.laenge) : R.laenge; R.falschGezeigt = R.panne; R.panne = false; zeigen(s, s === 'kurz' ? T.soKurz : T.so); }
  // Pony und Seiten wurden für die gesagte Länge bestellt; gilt am Ende die andere Art, bleibt es beim Einfachen
  const extraBei = (s) => (s === 'kurz') === (R.gesagt === 'kurz') && !!R.extra;
  function schnitt(stufe) { R.phase = 'schnitt'; R.fertig = stufe; O.zeige({}); O.stumm(); B.schneide(stufe, extraBei(stufe), () => { vib(15); B.froh(); klang.eins('super'); R.laenge = stufe; frage('spiegel', T.spiegel); }); }
  function ende() { const preis = R.waschen ? 1 : 0; R.phase = 'ende'; O.ich(T.danke, () => { klang.eins('kasse'); B.froh(); O.zeige({}); O.sagt(T.ende(T.preis[preis]), () => ui.ebeneZu()); const ex = extraBei(R.fertig);
    O.erg = { art: 'coiffeur', laenge: R.fertig, extra: ex, schnitt: R.fertig === a.laenge && ex === a.extra, geprueft: R.nach === 0 && R.ersterSchnitt === a.laenge, falschGezeigt: !!R.falschGezeigt, korrigiert: R.korrigiert, waschen: R.waschen, preis: R.waschen === a.waschen, nett: R.gruss && R.bitte && !R.will, gruss: R.gruss, bitte: R.bitte, will: R.will, gesagt: R.gesagt }; }); }
  O.klick((d) => { const b = R.b;
    if (d.foto) { O.q('.be-zettel').classList.toggle('gross'); return; }
    if (R.phase === 'schnitt') return;
    if (d.gruss) b.gruss = true; else if (d.verb) b.verb = T.verb[+d.verb]; else if (d.was) b.was = d.was; else if (d.bitte) b.bitte = true;
    else if (d.a === 'zurueck') { if (b.bitte) b.bitte = false; else if (b.was) b.was = null; else if (b.verb) b.verb = null; else b.gruss = false; }
    else if (d.a === 'sag') return sagen();
    else if (d.ex) { R.extra = d.ex === '0'; return O.ich((R.laenge === 'kurz' ? T.seitenA : T.ponyA)[+d.ex], () => { B.nicken(); frage('waschen', T.waschen); }); }
    else if (d.wa) { R.waschen = d.wa === '0'; return O.ich(T.waschenA[+d.wa], () => { B.nicken(); if (!R.waschen) return kammFrage(); R.phase = 'bad'; O.zeige({}); O.stumm(); B.waschen(kammFrage); }); }
    else if (d.ka) { const i = LAENGE.indexOf(R.kamm); return O.ich(d.ka === 'ja' ? T.ja : d.ka === 'laenger' ? T.laenger : T.kuerzer, () => { if (d.ka === 'ja') { B.zeigt(null); R.ersterSchnitt = R.kamm; return schnitt(R.kamm); } R.korrigiert++; const n = Math.max(0, Math.min(3, i + (d.ka === 'laenger' ? -1 : 1))); B.nicken(); zeigen(LAENGE[n], T.aendert); }); }
    else if (d.sp) { if (d.sp === 'ja') return ende(); const i = LAENGE.indexOf(R.fertig); return O.ich(d.sp === 'laenger' ? T.laenger : T.kuerzer, () => { if (d.sp === 'laenger') { R.zuKurz = true; B.lacht(); bau(); return O.sagt(T.laenge); } R.nach++; O.zeige({}); O.sagt(T.noch, () => schnitt(LAENGE[Math.min(3, i + 1)])); }); }
    bau(); });
  if (/[?&]test/.test(location.search)) window.COIFFEUR = { R, O, B, haarForm };
  bau(); return O.fertig(() => B.ende());
}
