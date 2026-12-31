// 💊 „Apotheke“: sagen, wo es wehtut, Fragen beantworten, die Packung prüfen, die Einnahme nach Gehör notieren.
// Lernsinn: Beschwerden beschreiben (à la / au / aux), Allergie nennen, Packung lesen, Dosierung verstehen. Nur erfundene, harmlose Mittel.
import { P, BAU, TEILE, STOFFE, verben, verbFuer, leidSatz, leidRichtig, einnahme, einnahmeSoll } from './vorort-daten.js';
import { apothekeBuehne, APOTHEKE } from './apotheke-3d.js';
import { vorOrt } from './vorort.js';
const NAME = { hals: 'Halsweh', fuss: 'Eine Blase am Fuß', augen: 'Trockene Augen', arm: 'Ein Mückenstich am Arm' }, SEIT = ['seit gestern', 'seit drei Tagen'], STOFF = { honig: 'Honig', latex: 'Latex', kamille: 'Kamille', lavendel: 'Lavendel' }, WANN = ['Morgens', 'Mittags', 'Abends', 'Vor dem Schlafen'];
export const apothekeZettel = (a) => [NAME[a.leid] + ', ' + SEIT[a.seit], 'Alter: ' + a.alter, a.allergie ? 'Allergie: ' + STOFF[a.allergie] : 'Keine Allergie'];
export function apothekeSpiel({ ui, a, sp, vib = () => {}, platz, klang, holeKunde }) {
  const T = P[sp], O = vorOrt({ ui, name: 'apotheke', sp, platz, ort: APOTHEKE, zettel: apothekeZettel(a), klang, mitte: '<div class="vo-karte" hidden></div>' }), B = apothekeBuehne(O.P3, holeKunde, klang), R = { a, phase: 'leid', b: {}, umweg: 0, form: 0, plan: [0, 0, 0, 0], tage: 0, art: null, seiten: 1, sagte: {}, gemeldet: false, umsonst: 0 }, chip = O.chip; let mass = '';
  O.redet = (v) => B.redet(v); const sicht = () => (R.phase === 'packung' ? 'packung' : 'theke');
  O.P3.bild = (dt) => { B.bild(dt); const m = innerWidth + 'x' + innerHeight + sicht(); if (m !== mass) { B.kamera(sicht(), mass ? 0.7 : 0.01); mass = m; } };
  const naechstes = () => BAU[sp].folge.find((x) => !R.b[x]);
  function bau() { if (O.warte) return; const p = R.phase, kt = O.q('.vo-karte'); kt.hidden = p !== 'plan';
    if (p === 'leid') { const n = naechstes(), c = n === 'verb' ? verben(sp).map((v) => chip(R.b.gruss || sp === 'en' ? v : v[0].toUpperCase() + v.slice(1), 'data-verb="' + v + '"')).join('') : n === 'art' ? BAU[sp].arten.map((v) => chip(v, 'data-art="' + v + '"')).join('') : n === 'teil' ? TEILE.map((t) => chip(BAU[sp].teil[t][1], 'data-teil="' + t + '"')).join('') : ''; const leer = !R.b.verb && !R.b.teil; return O.zeige({ satz: leidSatz(R.b, sp), luecke: !!n, weg: !!(R.b.gruss || !leer), chips: (leer && !R.b.gruss && !R.war ? chip(T.gruss + ',', 'data-gruss="1"') : '') + c, knopf: ['Sagen', 'sag', !!n] }); }
    if (p === 'mehr') return O.zeige({ chips: [1, 2].sort(() => 0.5 - R.los).map((i) => chip(T.mehr[a.leid][i], 'data-mehr="' + i + '"')).join('') });
    if (p === 'seit') return O.zeige({ chips: T.seitdem.map((t, i) => chip(t, 'data-seit="' + i + '"')).join('') });
    if (p === 'allergie') return O.zeige({ chips: chip(T.keine, 'data-al="nein"') + STOFFE.map((s) => chip(T.gegen[s], 'data-al="' + s + '"')).join('') });
    if (p === 'packung') return O.zeige({ chips: '<button type="button" class="be-chip vo-dreh" data-dreh="1">↻ Umdrehen</button>' + chip(T.passt, 'data-pk="gut"') + chip(T.alter, 'data-pk="alter"') + chip(T.drin[R.nenn], 'data-pk="stoff"') });
    if (p === 'plan') { kt.innerHTML = '<h3>Deine Notiz</h3><div class="vo-zeiten">' + WANN.map((w, i) => '<button type="button" data-z="' + i + '" aria-pressed="' + (R.plan[i] > 0) + '"><span>' + w + '</span><b>' + (R.plan[i] || '–') + '</b></button>').join('') + '</div><div class="vo-tage"><span>Höchstens</span>' + [3, 5, 7].map((t) => '<button type="button" data-tage="' + t + '" aria-pressed="' + (R.tage === t) + '">' + t + ' Tage</button>').join('') + '</div>'; return O.zeige({ knopf: ['Fertig notiert', 'notiert', !R.tage || !R.plan.some(Boolean)] }); }
    return O.zeige({}); }
  const frage = (p, t, vor = '') => { R.phase = p; bau(); O.sagt(vor + t); };
  function sagen() { const b = { ...R.b }, t = leidSatz(b, sp) + '.'; if (!R.war) R.gruss = !!b.gruss; O.ich(t, () => { const vor = !R.war && !b.gruss ? T.nurGruss + ' ' : ''; R.war = true; R.b = {}; const v = verbFuer(sp, a.leid), sinn = sp === 'fr' ? b.verb === v : (b.verb === 'juckt' || /juckt|itches/.test(b.verb)) === /juckt|itches/.test(v); if (b.teil !== a.leid || !sinn) { R.umweg++; B.hm(); return frage('leid', T.wo, vor); } if (t.replace(T.gruss + ', ', '').toLowerCase() !== leidRichtig(a.leid, sp).toLowerCase()) R.form++; B.nicken(); klang.eins('gut'); R.los = Math.random(); frage('mehr', T.mehr[a.leid][0], vor + T.aha(leidRichtig(a.leid, sp)) + ' '); }); }
  // Packung: beim ersten Mal kann der Allergiestoff drin sein oder sie ist nur für Erwachsene; wer seine Allergie nicht nennt, bekommt sie sicher mit dem Stoff
  function packung() { const s = R.sagte.al, vergessen = a.allergie === sorte && s !== a.allergie; R.panne = vergessen ? 'stoff' : a.panne; R.nenn = a.allergie || sorte; R.art = R.panne === 'stoff' ? { stoff: sorte, alter: 12 } : R.panne === 'alter' ? { alter: 'erw' } : { alter: 12 }; R.phase = 'packung'; B.packung(a, T, R.art); bau(); O.sagt(T.hier); }
  const sorte = { hals: 'honig', fuss: 'latex', augen: 'kamille', arm: 'lavendel' }[a.leid];
  function dosis() { R.phase = 'plan'; R.genommen = R.art; B.weg(); bau(); O.sagt(einnahme(a, sp) + ' ' + T.danach); }
  function ende() { const soll = einnahmeSoll(a), mengen = soll.every((x, i) => x === R.plan[i]), tage = R.tage === a.tage, schlecht = R.art.stoff === a.allergie && !!a.allergie ? 'stoff' : R.art.alter === 'erw' ? 'alter' : null; R.phase = 'ende'; O.q('.vo-karte').hidden = true; O.ich(T.tschuess, () => { B.froh(); klang.eins('super'); O.zeige({}); O.sagt(T.ende, () => ui.ebeneZu()); O.erg = { art: 'apotheke', gesagt: !R.umweg && !R.falsch, gruss: R.gruss, form: R.form, umweg: R.umweg, falsch: R.falsch, schlecht, gemeldet: R.gemeldet, mengen, tage, plan: R.plan, noch: O.noch, gelesen: O.gelesen }; }); }
  O.klick((d) => { const b = R.b;
    if (d.gruss) b.gruss = true; else if (d.verb) b.verb = d.verb; else if (d.art) b.art = d.art; else if (d.teil) b.teil = d.teil;
    else if (d.a === 'zurueck') { const l = BAU[sp].folge.filter((x) => b[x]); if (l.length) delete b[l[l.length - 1]]; else delete b.gruss; }
    else if (d.a === 'sag') return sagen(); else if (d.mehr) { if (d.mehr !== '1') R.falsch = 'mehr'; return O.ich(T.mehr[a.leid][+d.mehr], () => frage('seit', T.seit)); }
    else if (d.seit) { if (+d.seit !== a.seit) R.falsch = 'seit'; return O.ich(T.seitdem[+d.seit], () => { frage('allergie', T.allergie); }); }
    else if (d.al) { R.sagte.al = d.al === 'nein' ? null : d.al; if (R.sagte.al !== a.allergie) R.falsch = 'allergie'; return O.ich(d.al === 'nein' ? T.keine : T.gegen[d.al], () => { B.nicken(); packung(); }); }
    else if (d.dreh) { B.dreh(); R.seiten = 2; return; }
    else if (d.pk) { return O.ich(d.pk === 'gut' ? T.passt : d.pk === 'alter' ? T.alter : T.drin[R.nenn], () => { if (d.pk === 'gut') return dosis(); if (d.pk === R.panne && !R.gemeldet && (d.pk === 'alter' || R.art.stoff === R.nenn)) { R.gemeldet = d.pk; klang.eins('gut'); vib(15); R.art = { alter: 12 }; B.packung(a, T, R.art); bau(); return O.sagt(T.ja); } R.umsonst++; bau(); O.sagt(T.nein); }); }
    else if (d.z) { const i = +d.z; R.plan[i] = (R.plan[i] + 1) % 3; } else if (d.tage) R.tage = +d.tage; else if (d.a === 'notiert') return ende(); bau(); });
  if (/[?&]test/.test(location.search)) window.APOTHEKE = { R, O, B, soll: einnahmeSoll(a) };
  bau(); setTimeout(() => { if (O.k.isConnected) O.sagt(T.frage); }, 900);
  return O.fertig(() => B.ende());
}
