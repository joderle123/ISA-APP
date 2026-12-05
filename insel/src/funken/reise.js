// Funkenreich: Reisen und Entdecken (Etappe A). Tageszeit und Wetter je Karte, besuchte und gesehene Karten (Weltkarte),
// Teleport zwischen Städten und Lagern gegen Gold, Geheimnisse (versteckte Truhe, Lore-Stein, Aussichtspunkt, seltener Händler),
// Schrein-Segen. Reine Spielregeln, keine Grafik.
import { GEBIETE, REGIONEN, TAG, SELTENHEIT } from './daten.js';
import { S, gibEp, wechsel } from './spiel.js';
import { neuerGegenstand, teilStufe, gegPreis } from './werte.js';
import { zufall, rnd } from './zufall.js';
import { explosion, ring, saeule, FN } from './effekte.js';

// ---------- Tageszeit (aus der Spielzeit, startet am Morgen) und Wetter ----------
export function tageszeit() { const h = S.held; return (((h ? h.spielzeit || 0 : 0) / TAG.dauer) * 24 + 9) % 24; }
export function istNacht() { const t = tageszeit(); return t >= TAG.nachtVon || t < TAG.nachtBis; }
// 0 = Tag, 1 = tiefe Nacht (weicher Übergang in der Dämmerung)
export function nachtStaerke() {
  const t = tageszeit(), w = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t >= 12 ? w(19.5, 22, t) : 1 - w(4.5, 7, t);
}
export const draussen = (id) => { const g = GEBIETE[id || S.gebiet]; return !!g && (g.art === 'feld' || g.art === 'lager' || g.art === 'akademie' || g.draussen); };
export const sichererOrt = (id) => { const g = GEBIETE[id || S.gebiet]; return !!g && (g.art === 'stadt' || g.art === 'lager' || g.art === 'innen' || g.art === 'akademie'); };
function wetterWahl(id) {
  const g = GEBIETE[id], w = g.wetter; if (!w || !draussen(id)) return 'klar';
  return rnd.gewichtet(Object.keys(w).map((n) => [n, w[n]]));
}
// Monster-Gewicht je Tageszeit und Wetter (Nachtwesen nachts doppelt, Regenwesen bei Regen doppelt)
export function wetterMal(g, mid) {
  let f = 1;
  if (g.nacht && g.nacht.indexOf(mid) >= 0 && istNacht()) f *= 2;
  if (g.regen && g.regen.indexOf(mid) >= 0 && S.wetter.art === 'regen') f *= 2;
  return f;
}
export function reiseSchritt(dt) {
  const h = S.held;
  if (h.segen > 0) h.segen = Math.max(0, h.segen - dt);
  S.wetter.t -= dt;
  if (S.wetter.t <= 0) { const alt = S.wetter.art; S.wetter.art = wetterWahl(S.gebiet); S.wetter.t = TAG.wetterWechsel; if (alt !== S.wetter.art && S.wetter.art !== 'klar') S.aus('meldung', { text: S.wetter.art === 'regen' ? 'Es beginnt zu regnen.' : 'Nebel zieht auf.', farbe: '#b9d0e6' }); }
}

// ---------- Betreten: besucht, Wetter, Geheimnisse, seltener Händler ----------
export function reiseBetreten(id, k) {
  const h = S.held, g = GEBIETE[id];
  if (!h.besucht[id]) { h.besucht[id] = true; if (g.art !== 'dungeon' && g.art !== 'innen') S.aus('meldung', { text: 'Neu entdeckt: ' + g.name, farbe: '#8ef0ff' }); }
  if (g.art === 'stadt' || g.art === 'lager') h.heim = id;
  if (g.art === 'innen') { if (!h.besucht.stadt) h.besucht.stadt = true; }
  for (const t of g.tore || []) h.gesehen[t.nach] = true;
  S.wetter.art = wetterWahl(id); S.wetter.t = TAG.wetterWechsel;
  for (const o of k.objekte) {
    if (!o.geheim) continue;
    if (o.art === 'truhe' && h.entdeckt[o.geheim]) { o.offen = true; o.versteckt = false; }
  }
  // Der seltene Händler ist nur manchmal da (wechselt alle zwei Spieltage)
  const tag = Math.floor((h.spielzeit || 0) / (TAG.dauer * 2));
  for (let i = k.objekte.length - 1; i >= 0; i--) {
    const o = k.objekte[i]; if (o.rolle !== 'wanderhaendler') continue;
    if (zufall('pip:' + id + ':' + tag).next() > 0.55) k.objekte.splice(i, 1);
    else o.waren = haendlerWaren(id, tag);
  }
}
function haendlerWaren(id, tag) {
  const h = S.held, R = zufall('waren:' + id + ':' + tag), g = GEBIETE[id], l = Math.max(h.level, Array.isArray(g.stufe) ? g.stufe[1] : 1);
  if (h.klasse === 'neuling') return [];
  const waren = [];
  for (let i = 0; i < 3; i++) {
    const typ = R.wahl(['waffe', 'ruestung', 'nebenhand', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett']);
    const gg = neuerGegenstand(typ, h.klasse, teilStufe(typ, h.klasse, l + 1), R.chance(0.3) ? 2 : 1, R);
    waren.push({ g: gg, preis: gegPreis(gg) * 5 });
  }
  return waren;
}
export function haendlerKaufen(o, i) {
  const h = S.held, w = o.waren && o.waren[i]; if (!w || w.verkauft) return { ok: false, grund: 'Schon verkauft.' };
  if (h.gold < w.preis) return { ok: false, grund: 'Dafür reicht dein Gold nicht.' };
  if (h.inventar.length >= S.werte.plaetze) return { ok: false, grund: 'Deine Tasche ist voll.' };
  h.gold -= w.preis; w.verkauft = true; h.inventar.push(w.g); w.g.neu = true; S.ton('gold');
  return { ok: true };
}

// ---------- Geheimnisse ----------
export function entdecke(key, text) {
  const h = S.held; if (!key || h.entdeckt[key]) return false;
  h.entdeckt[key] = true;
  const ep = Math.round(30 + 25 * h.level);
  gibEp(ep);
  S.aus('banner', { titel: 'Geheimnis entdeckt!', unter: (text || '') + ' +' + ep + ' EP · ' + entdeckerText(GEBIETE[key.split(':')[0]].region), farbe: '#8ef0ff' });
  S.ton('selten');
  return true;
}
export function entdeckerZahl(region) {
  let alle = 0, da = 0; const h = S.held;
  for (const id in GEBIETE) { const g = GEBIETE[id]; if (g.region !== region || !g.geheimnisse) continue; alle += g.geheimnisse.length; for (let i = 0; i < g.geheimnisse.length; i++) if (h.entdeckt[id + ':' + i]) da++; }
  return { alle, da };
}
export const entdeckerText = (region) => { const z = entdeckerZahl(region); return 'Entdecker ' + REGIONEN[region].name + ': ' + z.da + '/' + z.alle; };
// Benutzen von Lore-Stein, Aussichtspunkt, Schrein und Reisestein. Rückgabe true = erledigt
export function benutzeObjekt(o) {
  const h = S.held, k = S.karte;
  if (o.art === 'lore') { S.aus('dialog', { art: 'lore', name: 'Alter Stein', text: o.text, bild: 'rune' }); entdecke(o.geheim, 'Ein alter Stein erzählt.'); return true; }
  if (o.art === 'aussicht') {
    k.gesehen.fill(1);
    for (const t of GEBIETE[S.gebiet].tore || []) h.gesehen[t.nach] = true;
    saeule(o.x, o.y, '160,230,255', 1.4); ring(o.x, o.y, 3, '#8ef0ff', 0.7, 0.2);
    if (!entdecke(o.geheim, 'Du siehst weit über das Land.')) S.aus('meldung', { text: 'Du schaust weit über das Land.', farbe: '#8ef0ff' });
    return true;
  }
  if (o.art === 'schrein') {
    if (o.benutzt) { S.aus('meldung', { text: 'Der Schrein ruht. Komm später wieder.', farbe: '#d9dde6' }); return true; }
    o.benutzt = true; h.segen = 300;
    saeule(o.x, o.y + 0.6, '255,240,180', 1.6); explosion(o.x, o.y, 30, FN.gold, 4, 0.1, 1);
    S.aus('banner', { titel: 'Segen des Schreins', unter: '5 Minuten: +10 % EP und +5 % Schaden', farbe: '#ffe9a0' }); S.ton('levelup');
    return true;
  }
  if (o.art === 'reisestein') { S.aus('weltkarte', { reisen: true }); return true; }
  return false;
}

// ---------- Teleport zwischen Städten und Lagern ----------
export const reiseOrte = () => Object.keys(GEBIETE).filter((id) => GEBIETE[id].ort);
export const reiseKosten = (ziel) => Math.round(20 + (GEBIETE[ziel].teleport || 0) + 2.5 * S.held.level);
export function kannReisen(ziel) {
  const h = S.held, g = GEBIETE[ziel];
  if (!g || !g.ort) return { ok: false, grund: 'Dorthin kannst du nicht reisen.' };
  if (!h.besucht[ziel]) return { ok: false, grund: 'Du warst noch nicht dort.' };
  if (ziel === S.gebiet) return { ok: false, grund: 'Du bist schon hier.' };
  if (GEBIETE[S.gebiet].art === 'dungeon') return { ok: false, grund: 'Aus einem Dungeon kannst du nicht reisen.' };
  if (h.gold < reiseKosten(ziel)) return { ok: false, grund: 'Dir fehlt Gold (' + reiseKosten(ziel) + ').' };
  return { ok: true, grund: '' };
}
export function reisen(ziel) {
  const r = kannReisen(ziel); if (!r.ok) { S.aus('meldung', { text: r.grund, farbe: '#ff9a9a' }); return false; }
  S.held.gold -= reiseKosten(ziel);
  saeule(S.held.x, S.held.y, '140,200,255', 1.2);
  wechsel(ziel, { feuer: true, reise: true });
  S.ton('gold');
  return true;
}
void SELTENHEIT;
