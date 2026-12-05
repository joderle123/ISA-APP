// Funkenreich: Spielzustand und Spielregeln. Held, Monster (vier Arten + Bosse), Geschosse, Beute, EP und Level,
// Kompass-Ereignisse, Gebietswechsel, Akademie mit Übungsplätzen und Aufnahmeprüfung.
// Keine Grafik und kein HTML hier: die Oberfläche hört über S.aus(name, daten) zu, Klänge über S.ton(name).
import {
  KLASSEN, FAEHIGKEITEN, MONSTER, GEBIETE, ESSEN, TRANK, KARTEN, SELTENHEIT, HELD, BEUTE, ELITE, ELITE_EIGEN, KOMPASS, PRUEFUNGEN, PRUEFUNG_LEVEL,
  monsterLeben, monsterSchaden, monsterEp, epBis, MAX_LEVEL, waffenStufe, ruestungStufe, goldBeute, AUFWERT_CHANCE, aufwertSteine, aufwertGold, MAX_PLUS,
  ATTRIBUTE, PUNKTE_JE_LEVEL, KLASSEN_ATT, KARTEN_CHANCE, THEMEN, FAECHER, MODUL_ANZAHL, LERN_LOHN, KAPITEL_LOHN, KLASSEN_ANF, STUFE2, MEISTERSTUECKE, QUESTS, TOD_EP,
  BOSSE, GRUPPEN_MATERIAL,
} from './daten.js';
import { PLAETZE, SETS, MATERIAL, MATERIAL_CHANCE, NEU_TEIL_ANTEIL } from './inhalt/gegenstaende.js';
import { nutzeFaehigkeit, faehigSchritt, klasseStart, punkteSoll } from './faehig.js';
import { bossKI, bossSchritt, bossLeeren, weltSchritt, weltbossBesiegt, eckeMal } from './boss.js';
import { reiseBetreten, reiseSchritt, istNacht, wetterMal, sichererOrt, draussen, benutzeObjekt, entdecke } from './reise.js';
import { baueKarte, bewege, sicht, istFest } from './welt.js';
import { neuerKompass, stoss, setze, kompassSchritt } from './kompass.js';
import { neuerGegenstand, berechneWerte, gegName, gegFarbe, setzeNaechsteId, waffenSchaden, karteName, passt, teilStufe } from './werte.js';
import { funke, explosion, zahl, bogen, ring, saeule, ruck, blitz, effekteSchritt, effekteLeeren, FN, fx } from './effekte.js';
import { rnd } from './zufall.js';
import { kurse, platzhalterSetzen } from './kurse.js';
import { gitterSetzen } from './dungeon.js';

const leer = () => {};
export const S = {
  held: null, karte: null, gebiet: 'stadt', etage: 1, monster: [], geschosse: [], beute: [], tiere: [],
  zeit: 0, kompass: neuerKompass(), werte: null, kamera: { x: 0, y: 0 },
  eingabe: { mx: 0, my: 0, angriff: false, zielX: null, zielY: null, f1: 0, f2: 0, ausweichen: 0, trank: 0, benutzen: 0 },
  uebergang: null, boss: null, interaktion: null, spawnUhr: 0, torSperre: false, serie: { n: 0, t: 0 }, nahGegner: 0,
  aus: leer, ton: leer, panel: false, test: false, wetter: { art: 'klar', t: 60 },
};
export const NEUE_TEILE = ['nebenhand', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett'];
export const H = () => S.held;

// ---------- Held ----------
export function neuerHeld({ klasse = 'neuling', koerper = 'm', haar = 0, haut = 'mittel' } = {}) {
  const h = {
    klasse, koerper, haar, level: 1, ep: 0, gold: HELD.startGold, steine: 0, traenke: HELD.startTraenke, essen: { apfel: 2, brot: 1, honig: 0, pizza: 0 },
    inventar: [], waffe: null, ruestung: null, kartenBesitz: {}, buch: { besiegt: {}, karten: {} }, pruefung: null, bosse: {}, schmiedGeschenk: false,
    att: { kraft: 5, gewandtheit: 5, ausdauer: 5, geist: 5, geschick: 5, glueck: 5 }, punkte: 0, stufe: 1, gelernt: { themen: {}, module: {} }, quests: {}, questsFertig: {},
    nebenhand: null, kopf: null, umhang: null, schuhe: null, ring: null, amulett: null, fert: {}, sp: 0, leiste: [null, null, null, null], umverteilt: 0,
    material: {}, entdeckt: {}, besucht: { stadt: true }, gesehen: {}, spielzeit: 0, weltboss: null, segen: 0, heim: 'stadt',
    buffs: {}, sprung: null, hoehe: 0, langsam: 0,
    x: 0, y: 0, r: 0.3, blickX: 1, blickY: 0, leben: 1, angriffCd: 0, skillCd: {}, ausweichCd: 0, ausweichT: 0, schutz: 0, adx: 0, ady: 0,
    trankCd: 0, kritLadung: 0, anim: null, ausl: [], kombo: 0, haut, schild: 0, schildT: 0, lunge: 0, lungeW: 0, laeuft: false, wipp: 0, getroffenT: 9, rastet: false, tot: 0, leihKlasse: null, sauberT: 0,
  };
  h.waffe = neuerGegenstand('waffe', klasse, 1, 0);
  h.ruestung = neuerGegenstand('ruestung', klasse, 1, 0);
  if (klasse !== 'neuling') { h.nebenhand = neuerGegenstand('nebenhand', klasse, 1, 0); klasseStart(h); }
  const plus = KLASSEN_ATT[klasse].plus; for (const a in plus) h.att[a] += plus[a];
  return h;
}
export function punktVerteilen(a) {
  const h = S.held; if (!(h.punkte > 0) || !ATTRIBUTE[a]) return false;
  h.punkte--; h.att[a]++; const anteil = h.leben / S.werte.leben; neuWerte(); h.leben = Math.round(anteil * S.werte.leben); return true;
}

// ---------- Lernen: Anforderungen ----------
// Lernstand: fertig, wenn die Kurs-Schnittstelle (kurse.js) es sagt oder der Held es schon gelernt hat
const gelerntId = (id) => { const g = S.held.gelernt; return !!(THEMEN[id] ? g.themen[id] : g.module[id]) || kurse.istFertig(id); };
platzhalterSetzen({ istFertig: (id) => { const g = S.held && S.held.gelernt; return !!g && !!(THEMEN[id] ? g.themen[id] : g.module[id]); }, fortschritt: (id) => (S.held && (THEMEN[id] ? S.held.gelernt.themen[id] : S.held.gelernt.module[id]) ? 1 : 0) });
export function lernStand(id) {
  if (THEMEN[id]) return gelerntId(id) ? 'fertig' : THEMEN[id].vor.every((v) => gelerntId(v)) ? 'offen' : 'zu';
  const m = /^([a-z]+)(\d)$/.exec(id); if (!m || !FAECHER[m[1]]) return 'zu';
  if (gelerntId(id)) return 'fertig';
  return +m[2] === 1 || gelerntId(m[1] + (+m[2] - 1)) ? 'offen' : 'zu';
}
export const anzahlModule = () => { let n = 0; for (const f in FAECHER) for (let i = 1; i <= MODUL_ANZAHL; i++) if (gelerntId(f + i)) n++; return n; };
// prüft { level, themen, module } → { ok, fehlt: [Texte] }
export function anfPruefen(anf) {
  const h = S.held, fehlt = [];
  if (!anf) return { ok: true, fehlt };
  if (anf.level && h.level < anf.level) fehlt.push('Level ' + anf.level);
  for (const t of anf.themen || []) if (!gelerntId(t)) fehlt.push('Thema „' + THEMEN[t].name + '“');
  if (typeof anf.module === 'number' && anzahlModule() < anf.module) fehlt.push(anf.module + (anf.module === 1 ? ' Fach-Modul' : ' Fach-Module') + ' (du hast ' + anzahlModule() + ')');
  if (Array.isArray(anf.module)) for (const m of anf.module) if (!gelerntId(m)) fehlt.push('Modul ' + m);
  // Etappen im Prüfungs-Training (alle Fächer zusammen; ein bestandener Probe-Test zählt alle Etappen seines Moduls)
  if (anf.etappen && kurse.etappen() < anf.etappen) fehlt.push(anf.etappen + ' Etappen im Prüfungs-Training (du hast ' + kurse.etappen() + ')');
  return { ok: !fehlt.length, fehlt };
}
// Lohn für ein geschafftes Kapitel (Thema noch nicht ganz) oder neue Etappen im Prüfungs-Training, Gold aus dem Training
export function kursLohn({ kapitel = 0, etappen = 0, gold = 0 } = {}) {
  const h = S.held; if (!h) return;
  const steine = kapitel * KAPITEL_LOHN.steine + etappen * KAPITEL_LOHN.etappeSteine;
  const ep = Math.round(epBis(h.level) * (kapitel * KAPITEL_LOHN.anteil + etappen * KAPITEL_LOHN.etappeAnteil));
  if (steine) h.steine += steine; if (ep) gibEp(ep); if (gold) h.gold += gold;
  const t = [kapitel ? 'Kapitel geschafft!' : etappen ? (etappen === 1 ? 'Etappe geschafft!' : etappen + ' Etappen geschafft!') : '', steine ? '+' + steine + (steine === 1 ? ' Funkenstein' : ' Funkensteine') : '', ep ? '+' + ep + ' EP' : '', gold ? '+' + gold + ' Gold' : ''].filter(Boolean);
  if (t.length) { S.aus('meldung', { text: t.join(' · '), farbe: '#8ef0ff', gross: !!(kapitel || etappen) }); S.ton(kapitel || etappen ? 'selten' : 'gold'); }
}
// Lektion bestanden (oder Test-Haken FUNKEN.lernen)
export function lernen(id, ohneLohn) {
  const h = S.held, g = h.gelernt;
  const thema = !!THEMEN[id];
  if (!thema && !/^(deutsch|mathe|francais)\d$/.test(id)) return false;
  const schon = thema ? g.themen[id] : g.module[id];
  if (thema) g.themen[id] = true; else g.module[id] = true;
  if (!schon && !ohneLohn) {
    const ep = Math.round(epBis(h.level) * LERN_LOHN.anteil);
    h.steine += LERN_LOHN.steine; gibEp(ep);
    S.aus('meldung', { text: (thema ? 'Thema gelernt: ' + THEMEN[id].name : 'Modul geschafft: ' + FAECHER[id.replace(/\d+$/, '')] + ' ' + id.replace(/^\D+/, '')) + '! +' + LERN_LOHN.steine + ' Funkensteine · +' + ep + ' EP', farbe: '#8ef0ff', gross: true });
    S.ton('selten');
  }
  S.aus('pruefung');
  return true;
}
export function starteSpiel(held, gebiet) {
  S.held = held; S.kompass = neuerKompass();
  S.werte = berechneWerte(held, S.kompass, S.werte);
  held.leben = S.werte.leben;
  betrete(gebiet || 'stadt', {});
}
function neuWerte() { S.werte = berechneWerte(S.held, S.kompass, S.werte); }

// ---------- Gebiete ----------
export function betrete(id, { etage = 1, von = null, seed = null, feuer = false } = {}) {
  const g = GEBIETE[id], h = S.held;
  S.gebiet = id; S.etage = etage;
  S.karte = baueKarte(id, etage, seed);
  S.monster.length = 0; S.geschosse.length = 0; S.beute.length = 0; S.boss = null; S.interaktion = null; S.aus('interaktion', null);
  effekteLeeren(); bossLeeren();
  const k = S.karte;
  reiseBetreten(id, k);
  const p = feuer && k.feuerPlatz ? k.feuerPlatz : (von && k.ankunft[von]) || k.start;
  h.sprung = null; h.hoehe = 0; h.langsam = 0;
  h.x = p.x; h.y = p.y; h.ausweichT = 0; h.rastet = false; h.lunge = 0; h.ausl.length = 0; h.anim = null;
  S.kamera.x = h.x; S.kamera.y = h.y;
  S.torSperre = true;
  // Übungspuppen
  for (const pu of k.puppen) S.monster.push(neuePuppe(pu.x, pu.y, pu.klasse));
  S.tiere = k.tiere.map((t) => ({ bild: t.bild, x: t.x, y: t.y, r: 0.3, zx: t.x, zy: t.y, warte: rnd.next() * 3, blick: 1, phase: rnd.next() * 6 }));
  schuelerErzeugen();
  questFunde();
  // Monster
  if (g.art === 'feld') { for (let i = 0; i < g.anzahl * 2 && S.monster.filter((m) => !m.puppe).length < g.anzahl; i++) spawneFeld(true); pruefungsElite(); }
  if (g.art === 'dungeon') spawneDungeon();
  S.aus('gebiet', { name: g.name + (g.art === 'dungeon' && g.etagen > 1 ? ' · Etage ' + etage + '/' + g.etagen : ''), stufe: g.stufe });
  S.aus('karte', k);
  neuWerte();
}
export function wechsel(nach, opts) {
  if (S.uebergang) return;
  S.uebergang = { t: 0, nach, opts: opts || {}, gewechselt: false };
  S.ton('tor');
}

function neuePuppe(x, y, klasse) {
  return { puppe: true, id: 'puppe', klasse, d: { name: 'Übungspuppe', bild: 'puppe', art: 'puppe' }, l: 1, x, y, r: 0.35, leben: 1e9, max: 1e9, schaden: 0, gr: 1, flash: 0, kx: 0, ky: 0, wackel: 0, phase: 0, blick: 1, tot: 0, erscheinen: 0, wach: false, betaeubt: 0 };
}
export function neuesMonster(id, x, y, l, opts) {
  opts = opts || {};
  const d = MONSTER[id], elite = !!opts.elite;
  const leben = Math.round(monsterLeben(l) * d.lf * (elite ? ELITE.leben : 1));
  const gr = (d.gr || 1) * (elite ? ELITE.gr : 1);
  const m = {
    id, d, l, x, y, r: Math.min(0.45, 0.3 * gr), leben, max: leben, schaden: monsterSchaden(l) * d.sf * (elite ? ELITE.schaden : 1),
    ep: monsterEp(l) * (elite ? ELITE.ep : 1) * (d.boss ? 8 : 1), elite, boss: !!d.boss, gr, name: opts.name || (elite ? d.name + ' ' + rnd.wahl(ELITE.namen) : d.name),
    pruefName: opts.pruefName || null, zustand: 'jagd', t: 0, cd: 0.5 + rnd.next(), heimX: x, heimY: y, flash: 0, kx: 0, ky: 0, betaeubt: 0, blick: 1,
    phase: rnd.next() * 6, wach: false, tot: 0, erscheinen: 0.5, wx: x, wy: y, wt: 0, rx: 0, ry: 0, traf: false, klemmt: 0, spezialCd: 4, salveCd: 3, gerufen: 0, zorn: false,
    flanke: (rnd.next() - 0.5) * 2.6, v: d.v, takt: 1, panzer: d.panzer || 0, eigen: [], ruhig: 0,
  };
  // Elite-Eigenschaften: 1, ab Level 8 oder im Dungeon 2
  if (elite && !d.boss && !opts.pruefName) {
    const n = l >= 8 || GEBIETE[S.gebiet].art === 'dungeon' ? 2 : 1, alle = Object.keys(ELITE_EIGEN);
    while (m.eigen.length < n) { const e = rnd.wahl(alle); if (m.eigen.indexOf(e) < 0) m.eigen.push(e); }
    for (const e of m.eigen) { const E = ELITE_EIGEN[e]; if (E.v) m.v *= E.v; if (E.takt) m.takt = E.takt; if (E.leben) { m.leben = Math.round(m.leben * E.leben); m.max = m.leben; } if (E.schaden) m.schaden *= E.schaden; if (E.panzer) m.panzer = Math.min(0.6, m.panzer + E.panzer); }
    m.eigenText = m.eigen.map((e) => ELITE_EIGEN[e].name).join(' · ');
  }
  S.monster.push(m);
  return m;
}
function spawneFeld(anfang) {
  const g = GEBIETE[S.gebiet], k = S.karte, h = S.held;
  const p = pruefAktiv();
  for (let versuch = 0; versuch < 20; versuch++) {
    const sp = k.spawns[(rnd.next() * k.spawns.length) | 0];
    if (!sp) return;
    if (Math.hypot(sp.x - h.x, sp.y - h.y) < (anfang ? 9 : 13)) continue;
    const grenze = g.stufe[0] + Math.min(1, sp.tiefe) * (g.stufe[1] - g.stufe[0]) + 0.6;
    const liste = g.monster.filter(([mid]) => MONSTER[mid].l <= grenze || (p && p.ziel.indexOf(mid) >= 0)).map(([mid, w]) => [mid, w * (p && p.ziel.indexOf(mid) >= 0 ? 4 : 1) * wetterMal(g, mid)]);
    if (!liste.length) continue;
    // Level nach Tiefe der Karte (weit weg vom Eingang = stärker), nie unter dem Grund-Level der Art
    const tiefL = Math.round(g.stufe[0] + Math.min(1, sp.tiefe) * (g.stufe[1] - g.stufe[0]) + (rnd.next() - 0.5) * 0.9);
    const mid = rnd.gewichtet(liste), l = Math.max(g.stufe[0], Math.min(g.stufe[1], Math.max(MONSTER[mid].l, tiefL)));
    const n = rnd.int(MONSTER[mid].art === 'fern' ? 1 : 2, MONSTER[mid].art === 'fern' ? 2 : 4);
    for (let i = 0; i < n; i++) {
      const x = sp.x + (rnd.next() - 0.5) * 2, y = sp.y + (rnd.next() - 0.5) * 2;
      if (istFest(k, x, y)) continue;
      neuesMonster(mid, x, y, l, { elite: rnd.chance(ELITE.anteil) });
    }
    return;
  }
}
function spawneDungeon() {
  const g = GEBIETE[S.gebiet], k = S.karte;
  const lmin = g.stufe[0] + (S.etage - 1), lmax = Math.min(g.stufe[1] + 1, lmin + 1);
  let n = 0;
  const orte = k.spawns.slice();
  while (n < g.anzahl && orte.length) {
    const sp = orte.splice((rnd.next() * orte.length) | 0, 1)[0];
    const mid = rnd.gewichtet(g.monster), anz = rnd.int(1, 3);
    for (let i = 0; i < anz && n < g.anzahl; i++) {
      const x = sp.x + (rnd.next() - 0.5) * 1.6, y = sp.y + (rnd.next() - 0.5) * 1.6;
      if (istFest(k, x, y)) continue;
      neuesMonster(mid, x, y, rnd.int(lmin, lmax), { elite: rnd.chance(ELITE.anteil * 1.6) }); n++;
    }
  }
  // Wachen (Schatzkammer, Zwischenboss) und Hebel-Gitter
  for (const w of k.wachen || []) {
    const liste = g.monster.slice().sort((a, c) => MONSTER[c[0]].l - MONSTER[a[0]].l), mid = liste[0][0];
    const m = neuesMonster(mid, w.x, w.y, Math.min(g.stufe[1] + 1, g.stufe[0] + S.etage), { elite: true, name: w.zwischen ? 'Hauptmann ' + MONSTER[mid].name : MONSTER[mid].name + ' der Schatzwache' });
    if (w.zwischen) { m.leben = m.max = Math.round(m.max * 1.8); m.gr *= 1.15; }
  }
  for (const hb of k.hebel || []) gitterSetzen(k, hb.gitter, true);
  if (k.bossPlatz && g.boss) {
    const b = neuesMonster(g.boss, k.bossPlatz.x, k.bossPlatz.y, MONSTER[g.boss].l);
    b.r = 0.5; b.schlaeft = true;
  } else if (k.bossPlatz) {   // Platzhalter-Dungeon (Labyrinth): Ausgang und ein Stein mit Hinweis
    k.objekte.push({ art: 'treppe', ziel: 'raus', bild: 'portalStern', x: k.bossPlatz.x + 1.5, y: k.bossPlatz.y });
    k.objekte.push({ art: 'lore', x: k.bossPlatz.x - 1.5, y: k.bossPlatz.y, text: g.stub || 'Hier geht es bald weiter.' });
  }
}

// ---------- Akademie: Prüfung ----------
export function pruefAktiv() { const p = S.held && S.held.pruefung; return p ? PRUEFUNGEN[p.klasse] : null; }
function pruefungsElite() {
  const h = S.held, p = h.pruefung;
  if (!p || p.elite || S.gebiet !== 'wiese') return;
  const P = PRUEFUNGEN[p.klasse], k = S.karte;
  const orte = k.spawns.filter((s) => s.tiefe > 0.45);
  const sp = orte[(rnd.next() * orte.length) | 0] || k.spawns[0];
  neuesMonster(P.elite.monster, sp.x, sp.y, 3, { elite: true, name: P.elite.name, pruefName: P.elite.name });
}
export function pruefungStarten(klasse) {
  const h = S.held;
  if (h.klasse !== 'neuling' || h.level < PRUEFUNG_LEVEL) return false;
  h.pruefung = { klasse, n: 0, elite: false };
  S.aus('pruefung');
  S.aus('meldung', { text: 'Prüfung begonnen. Geh auf die Nebelwiese!', farbe: '#ffd23f' });
  return true;
}
export function meisterAufstieg() {
  const h = S.held, st = STUFE2[h.klasse];
  if (!st || h.stufe >= 2 || !anfPruefen(st.anf).ok) return false;
  h.stufe = 2; neuWerte(); h.leben = S.werte.leben;
  saeule(h.x, h.y, '200,160,255', 2.2); ring(h.x, h.y, 3, '#c77dff', 0.8, 0.2); explosion(h.x, h.y, 60, FN.lila, 6, 0.12, 1.2); blitz('230,200,255', 0.7);
  S.aus('banner', { titel: 'Du bist jetzt ' + (h.koerper === 'w' ? st.nameF : st.name), unter: '+' + Math.round(st.bonus * 100) + ' % Schaden. Neue Fähigkeiten folgen.', farbe: '#d9b0ff' });
  S.ton('levelup'); return true;
}
export const pruefungFertig = () => { const p = S.held.pruefung; return !!p && p.n >= PRUEFUNGEN[p.klasse].n && p.elite; };
export function klasseWerden(klasse) {
  const h = S.held;
  h.klasse = klasse; h.pruefung = null; h.leihKlasse = null;
  const plus = KLASSEN_ATT[klasse].plus; for (const a in plus) h.att[a] += plus[a];
  h.waffe = neuerGegenstand('waffe', klasse, 1, 0);
  h.ruestung = neuerGegenstand('ruestung', klasse, 1, 0);
  h.nebenhand = neuerGegenstand('nebenhand', klasse, 1, 0);
  klasseStart(h);
  neuWerte(); h.leben = S.werte.leben;
  saeule(h.x, h.y, '255,230,140', 2.2); ring(h.x, h.y, 3, '#ffe27a', 0.8, 0.2); explosion(h.x, h.y, 50, FN.gold, 6, 0.12, 1.2); fx('lichtsaeule', h.x, h.y - 1.5, { s: 1.8, dauer: 1.4 }); fx('glanz', h.x, h.y - 0.6, { s: 2, dauer: 0.8 });
  blitz('255,240,200', 0.7); ruck(0.25);
  stoss(S.kompass, KOMPASS.ereignis.level.e, KOMPASS.ereignis.level.s);
  const kl = KLASSEN[klasse];
  S.aus('banner', { titel: 'Du bist jetzt ' + (h.koerper === 'w' ? kl.nameF : kl.name), unter: kl.kurz, farbe: '#ffe27a' });
  S.aus('pruefung');
  S.ton('levelup');
}
function pruefungZaehle(m) {
  const h = S.held, p = h.pruefung; if (!p) return;
  const P = PRUEFUNGEN[p.klasse];
  if (m.pruefName) { p.elite = true; S.aus('meldung', { text: m.pruefName + ' ist besiegt!', farbe: '#ffd23f' }); }
  else if (P.ziel.indexOf(m.id) >= 0 && p.n < P.n) { p.n++; }
  else return;
  S.aus('pruefung');
  if (pruefungFertig()) S.aus('meldung', { text: 'Prüfung geschafft! Geh zurück zur Akademie.', farbe: '#ffd23f' });
}

// ---------- Hauptschritt ----------
export function schritt(dt) {
  if (!S.held) return;
  const h = S.held;
  if (S.hitstop > 0) { S.hitstop -= dt; effekteSchritt(dt * 0.3, h.x, h.y); return; }
  S.zeit += dt; h.spielzeit = (h.spielzeit || 0) + dt;
  if (S.uebergang) {
    const u = S.uebergang; u.t += dt;
    if (u.t > 0.3 && !u.gewechselt) { u.gewechselt = true; betrete(u.nach, u.opts); }
    if (u.t > 0.65) S.uebergang = null;
  }
  if (h.tot) {
    h.tot += dt;
    if (h.tot > 2.4) {
      h.tot = 0; h.leben = S.werte.leben; const verlust = Math.min(h.ep, Math.round(TOD_EP * epBis(h.level))); h.ep -= verlust; setze(S.kompass, KOMPASS.ereignis.tod.e, KOMPASS.ereignis.tod.s); S.kompass.ausraster = 0;
      const heim = h.heim && GEBIETE[h.heim] ? h.heim : 'stadt';
      betrete(heim, { feuer: true });
      S.aus('meldung', { text: 'Du hast dich ' + (heim === 'stadt' ? 'in der Akademie' : 'in ' + GEBIETE[heim].name) + ' erholt.' + (verlust ? ' Du hast ' + verlust + ' EP verloren.' : ''), farbe: '#9fd0ff' });
    }
    monsterAlle(dt); effekteSchritt(dt, h.x, h.y); return;
  }
  heldSchritt(dt);
  faehigSchritt(dt);
  neuWerte();
  monsterAlle(dt);
  bossSchritt(dt);
  weltSchritt(dt);
  reiseSchritt(dt);
  geschosseSchritt(dt);
  beuteSchritt(dt);
  tiereSchritt(dt);
  leuteSchritt(dt);
  // Kompass
  const sicher = sichererOrt();
  const ereignis = kompassSchritt(S.kompass, dt, { kampf: !sicher, lebenAnteil: h.leben / S.werte.leben, nahGegner: S.nahGegner, rastet: h.rastet, zuege: S.werte.zuege });
  if (ereignis === 'ausraster') { S.aus('meldung', { text: 'Ausraster!', farbe: '#ff4a4a', gross: true }); blitz('255,40,40', 0.5); ruck(0.3); S.ton('ausraster'); }
  if (ereignis === 'ausrasterEnde') S.aus('meldung', { text: 'Du bist erschöpft.', farbe: '#7fb0ff' });
  // Heilung: Fokus, Rast, Akademie
  const max = S.werte.leben;
  let heil = S.werte.heil * max * dt;
  if (h.rastet) heil += 0.12 * max * dt * S.werte.rast;
  if (sicher) heil += HELD.regenStadt * max * dt;
  if (S.werte.fokusHeil > 0 && S.werte.kw.zustand === 'fokus') heil += S.werte.fokusHeil * max * dt;
  if (heil > 0 && h.leben < max) h.leben = Math.min(max, h.leben + heil);
  if (h.leben > max) h.leben = max;
  // Felder: Monster kommen nach
  const g = GEBIETE[S.gebiet];
  if (g.art === 'feld') {
    S.spawnUhr += dt;
    if (S.spawnUhr > 4) { S.spawnUhr = 0; let n = 0; for (const m of S.monster) if (!m.tot) n++; if (n < g.anzahl) spawneFeld(false); }
  }
  // Serie läuft ab
  if (S.serie.t > 0) { S.serie.t -= dt; if (S.serie.t <= 0) S.serie.n = 0; }
  ausloeser();
  if (S.karte.hinterhalte) hinterhaltSchritt();
  interaktionSuchen();
  effekteSchritt(dt, h.x, h.y);
  // Kamera
  const k = S.karte, c = S.kamera, f = Math.min(1, dt * 7);
  c.x += (h.x - c.x) * f; c.y += (h.y - 0.3 - c.y) * f;
  c.x = Math.max(0, Math.min(k.b, c.x)); c.y = Math.max(0, Math.min(k.h, c.y));
}

function heldSchritt(dt) {
  const h = S.held, E = S.eingabe, w = S.werte, k = S.karte;
  if (h.anim) { h.anim.t += dt; if (h.anim.t >= h.anim.dauer) h.anim = null; }
  for (let i = h.ausl.length - 1; i >= 0; i--) { const a = h.ausl[i]; a.t -= dt; if (a.t <= 0) { h.ausl.splice(i, 1); a.fn(); } }
  h.angriffCd -= dt; h.ausweichCd -= dt; h.trankCd -= dt; h.getroffenT += dt; h.lunge = Math.max(0, h.lunge - dt); h.sauberT += dt;
  if (h.langsam > 0) h.langsam -= dt;
  if (h.schildT > 0) { h.schildT -= dt; if (h.schildT <= 0) h.schild = 0; }
  if (h.schutz > 0) h.schutz -= dt;
  // Bewegung
  let mx = E.mx, my = E.my; const ml = Math.hypot(mx, my);
  if (ml > 1) { mx /= ml; my /= ml; }
  if (h.sprung) { h.laeuft = false; }
  else if (h.ausweichT > 0) {
    h.ausweichT -= dt;
    const v = HELD.ausweichen.weite / HELD.ausweichen.dauer;
    bewege(k, h, h.adx * v * dt, h.ady * v * dt);
    if (Math.random() < 0.7) funke(h.x, h.y, 0, 0, 0.3, 0.16, FN.weiss, 3, 0.4);
  } else if (ml > 0.1) {
    const v = w.tempo * (h.langsam > 0 ? 0.5 : 1);
    bewege(k, h, mx * v * dt, my * v * dt);
    if (!E.angriff) { h.blickX = mx; h.blickY = my; }
    h.laeuft = true; h.wipp += dt * w.tempo * 2.6;
    if (h.rastet) h.rastet = false;
  } else h.laeuft = false;
  // Übungsplatz: Neuling leiht sich die Waffe
  let leih = null;
  if (h.klasse === 'neuling') for (const o of k.objekte) if (o.art === 'platz' && o.klasse !== 'neuling' && h.x > o.x0 && h.x < o.x1 && h.y > o.y0 && h.y < o.y1) leih = o.klasse;
  if (leih !== h.leihKlasse) {
    h.leihKlasse = leih;
    if (leih) S.aus('meldung', { text: PRUEFUNGEN[leih].meister + ' leiht dir ' + (leih === 'krieger' ? 'ein Schwert' : leih === 'jaeger' ? 'einen Bogen' : 'einen Zauberstab') + '. Probier es an den Puppen!', farbe: '#ffe27a' });
    neuWerte();
  }
  // Aktionen
  if (E.ausweichen) { E.ausweichen = 0; ausweichen(mx, my, ml); }
  if (E.trank) { E.trank = 0; trinke(); }
  for (let i = 0; i < 4; i++) { const n = 'f' + (i + 1); if (E[n]) { E[n] = 0; nutzeFaehigkeit(h.leiste[i]); } }
  if (E.benutzen) { E.benutzen = 0; benutze(); }
  if (E.angriff && h.angriffCd <= 0 && h.ausweichT <= 0 && !h.sprung) { h.rastet = false; angriff(E.zielX, E.zielY); }
}

// ---------- Kampf: Held ----------
const winkelDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); };
export function sucheZiel(weite, richtung) {
  const h = S.held; let best = null, bs = 1e9;
  const bw = richtung != null ? richtung : Math.atan2(h.blickY, h.blickX);
  for (const m of S.monster) {
    if (m.tot || m.erscheinen > 0.3 || m.flug > 0 || m.unsichtbar > 0) continue;
    const dx = m.x - h.x, dy = m.y - h.y, d = Math.hypot(dx, dy);
    if (d > weite + m.r) continue;
    if (GEBIETE[S.gebiet].art === 'dungeon' && !sicht(S.karte, h.x, h.y, m.x, m.y)) continue;
    const s = d + winkelDiff(Math.atan2(dy, dx), bw) * 1.4 + (m.puppe ? 0.5 : 0);
    if (s < bs) { bs = s; best = m; }
  }
  return best;
}
// Lebende Gegner im Umkreis (für Flächen-Fertigkeiten)
export function gegnerIn(x, y, r) {
  const out = [];
  for (const m of S.monster) { if (m.tot || m.flug > 0 || m.unsichtbar > 0) continue; if (Math.hypot(m.x - x, m.y - y) <= r + m.r * 0.8) out.push(m); }
  return out;
}
export function wurf(mal, m) {
  const w = S.werte, h = S.held;
  if (m && !m.puppe && h.kritLadung <= 0) { const t = w.treffer - 0.03 * Math.max(0, m.l - h.level); if (Math.random() > t) return { dmg: 0, krit: false, verfehlt: true }; }
  if (m && m.d && m.d.gruppe && w.gegen[m.d.gruppe]) mal = (mal || 1) * (1 + w.gegen[m.d.gruppe]);
  let dmg = (w.min + Math.random() * (w.max - w.min + 1)) * (mal || 1);
  let krit = Math.random() < w.krit;
  if (h.kritLadung > 0) { krit = true; h.kritLadung--; }
  if (krit) dmg *= w.kritMal;
  return { dmg: Math.max(1, Math.floor(dmg)), krit };
}
function angriff(zx, zy) {
  const h = S.held, w = S.werte;
  let richtung = null;
  if (zx != null) richtung = Math.atan2(zy - h.y, zx - h.x);
  const ziel = sucheZiel(w.fern ? w.reichweite : w.reichweite + 1.2, richtung);
  let a = richtung != null ? richtung : Math.atan2(h.blickY, h.blickX);
  if (ziel && (richtung == null || winkelDiff(Math.atan2(ziel.y - h.y, ziel.x - h.x), richtung) < 0.9)) a = Math.atan2(ziel.y - h.y, ziel.x - h.x);
  h.blickX = Math.cos(a); h.blickY = Math.sin(a);
  h.lunge = 0.14; h.lungeW = a;
  h.angriffCd = 1 / w.angriffe;
  const takt = 1 / w.angriffe;
  if (!w.fern) {
    // kleiner Schritt zum Ziel, wenn es knapp außer Reichweite ist
    if (ziel) { const d = Math.hypot(ziel.x - h.x, ziel.y - h.y) - ziel.r; if (d > w.reichweite * 0.8) bewege(S.karte, h, Math.cos(a) * Math.min(0.45, d - w.reichweite * 0.7), Math.sin(a) * Math.min(0.45, d - w.reichweite * 0.7)); }
    // Kombo: Hieb, Rückhand, (ab Stufe 2 mit Langschwert) Stich
    const folge = h.klasse === 'krieger' && h.waffe && h.waffe.t >= 3 ? ['slash', 'backslash', 'thrust'] : h.klasse === 'krieger' ? ['slash', 'backslash'] : ['slash'];
    const name = folge[h.kombo++ % folge.length];
    h.anim = { name, t: 0, dauer: Math.min(0.42, takt * 0.95) };
    h.ausl.push({ t: h.anim.dauer * 0.35, fn: () => { nahkampf(a, w.reichweite + (name === 'thrust' ? 0.4 : 0), name === 'thrust' ? 0.6 : 1.15, name === 'thrust' ? 1.15 : 1, name); S.ton('hieb'); } });
  } else if (w.geschoss === 'pfeil') {
    h.anim = { name: 'shoot', t: 0, dauer: Math.min(0.6, takt * 0.95) };
    h.ausl.push({ t: h.anim.dauer * 0.66, fn: () => { schiesse(a, 'pfeil', 1, 0); S.ton('pfeil'); } });
  } else {
    h.anim = { name: 'spellcast', t: 0, dauer: Math.min(0.55, takt * 0.95) };
    h.ausl.push({ t: h.anim.dauer * 0.55, fn: () => { schiesse(a, w.geschoss, 1, 0); S.ton('zauber'); } });
  }
}
function nahkampf(a, reich, halbWinkel, mal, art) {
  const h = S.held;
  if (art === 'thrust') fx('flammenhieb', h.x + Math.cos(a) * 1.1, h.y + Math.sin(a) * 1.1 - 0.4, { w: a, s: 0.5, dauer: 0.25 });
  else { bogen(h.x + Math.cos(a) * 0.3, h.y + Math.sin(a) * 0.3 - 0.35, a, reich * 0.9, S.werte.kompassSchaden > 0.15 ? '#ffb0a0' : '#ffffff', halbWinkel * 1.6); fx('hieb', h.x + Math.cos(a) * 0.8, h.y + Math.sin(a) * 0.8 - 0.4, { w: a + (art === 'backslash' ? Math.PI : 0), s: 0.45, dauer: 0.2, ausblenden: true }); }
  let getroffen = 0;
  for (const m of S.monster) {
    if (m.tot) continue;
    const dx = m.x - h.x, dy = m.y - h.y, d = Math.hypot(dx, dy);
    if (d > reich + m.r + 0.2) continue;
    if (d > 0.6 && winkelDiff(Math.atan2(dy, dx), a) > halbWinkel) continue;
    const r = wurf(mal, m); schadeMonster(m, r.dmg, r.krit, h.x, h.y, 1, r.verfehlt); getroffen++;
  }
  return getroffen;
}
function schiesse(a, bild, mal, extra) {
  const h = S.held, w = S.werte;
  const v = bild === 'pfeil' ? 15 : 11.5;
  S.geschosse.push({ von: 'h', x: h.x + Math.cos(a) * 0.4, y: h.y + Math.sin(a) * 0.4 - 0.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.22, ttl: (w.reichweite + 1) / v, bild, mal, explo: extra || 0, t: 0, krit: h.kritLadung > 0 });
}
// Fertigkeit aus der Leiste (Platz 0–3); die Fertigkeiten selbst stehen in faehig.js
export function faehigkeit(i) { return nutzeFaehigkeit(S.held.leiste[i]); }
function ausweichen(mx, my, ml) {
  const h = S.held;
  if (h.ausweichCd > 0 || h.ausweichT > 0) return;
  let dx = mx, dy = my;
  if (ml < 0.1) { dx = h.blickX; dy = h.blickY; }
  const l = Math.hypot(dx, dy) || 1;
  h.adx = dx / l; h.ady = dy / l;
  h.ausweichT = HELD.ausweichen.dauer; h.schutz = HELD.ausweichen.schutz; h.ausweichCd = HELD.ausweichen.lade; h.rastet = false;
  S.ton('ausweichen');
}
export function trinke() {
  const h = S.held, max = S.werte.leben;
  if (h.traenke <= 0) { S.aus('meldung', { text: 'Keine Tränke mehr. Die Händlerin hat welche.', farbe: '#d9dde6' }); return false; }
  if (h.trankCd > 0) return false;
  if (h.leben >= max) { S.aus('meldung', { text: 'Du bist schon gesund.', farbe: '#d9dde6' }); return false; }
  h.traenke--; h.trankCd = TRANK.lade;
  const n = Math.round(max * TRANK.heil); h.leben = Math.min(max, h.leben + n);
  zahl(h.x, h.y - 1, '+' + n, '#5ff08a', 1.1);
  for (let i = 0; i < 14; i++) funke(h.x + (Math.random() - 0.5) * 0.8, h.y, 0, 0, 0.8, 0.12, FN.gruen, 2, Math.random() * 0.5);
  S.ton('trank');
  return true;
}
export function iss(id) {
  const h = S.held, e = ESSEN[id];
  if (!e || !(h.essen[id] > 0)) return false;
  h.essen[id]--;
  const max = S.werte.leben, n = Math.round(max * e.heil);
  h.leben = Math.min(max, h.leben + n);
  stoss(S.kompass, e.e, e.s);
  zahl(h.x, h.y - 1, '+' + n, '#5ff08a', 1);
  S.aus('meldung', { text: e.name + ': ' + e.text, farbe: '#ffe27a' });
  S.ton('essen');
  return true;
}

export function schadeMonster(m, dmg, krit, qx, qy, rueck, verfehlt, still) {
  if (m.tot) return;
  if (m.unverwundbar && !verfehlt) { if (!still) { zahl(m.x, m.y - 0.6 - 0.35 * m.gr, m.flug > 0 ? 'in der Luft' : 'geschützt', '#9fd8ff', 0.75, false, 0.5); S.ton('treffer'); } return; }
  if (still) { dmg = Math.max(1, Math.round(dmg * (1 - (m.d.panzer || 0)))); m.leben -= dmg; zahl(m.x, m.y - 0.5 - 0.35 * m.gr, dmg, '#ffb070', 0.75, false, 0.5); if (!m.wach) m.wach = true; if (m.leben <= 0) monsterStirbt(m); return; }
  if (verfehlt) { zahl(m.x, m.y - 0.55 - 0.35 * m.gr, 'daneben', '#b9b2d0', 0.7, false, 0.6); if (!m.wach) { m.wach = true; m.schlaeft = false; } return; }
  dmg = Math.max(1, Math.round(dmg * (1 - (m.panzer || 0))));
  m.flash = 0.12; m.ruhig = 0;
  if (m.eigen && m.eigen.length && !m.puppe) {
    if (m.eigen.indexOf('spiegel') >= 0 && S.held.schutz <= 0) { const r = Math.max(1, Math.round(dmg * ELITE_EIGEN.spiegel.spiegel)); S.held.leben = Math.max(1, S.held.leben - r); zahl(S.held.x, S.held.y - 1.1, '−' + r, '#d9a0ff', 0.8); }
    if (m.eigen.indexOf('rufer') >= 0 && !m.gerufen && m.leben - dmg < m.max * 0.5) { m.gerufen = 1; for (let i = 0; i < 2; i++) { const a = i * 3.1 + rnd.next(), x = m.x + Math.cos(a) * 1.6, y = m.y + Math.sin(a) * 1.6; if (!istFest(S.karte, x, y)) { const n = neuesMonster(m.id, x, y, m.l); n.wach = true; } } ring(m.x, m.y, 2, '#ffb627', 0.5); S.aus('meldung', { text: m.name + ' ruft Hilfe!', farbe: '#ffb627' }); }
  }
  const dx = m.x - qx, dy = m.y - qy, d = Math.hypot(dx, dy) || 1;
  const kraft = m.boss ? 0 : m.puppe ? 0 : (krit ? 6 : 4) * (rueck || 1) / m.gr;
  m.kx += dx / d * kraft; m.ky += dy / d * kraft;
  if (m.puppe) m.wackel = 0.5;
  const hoehe = 0.55 + 0.35 * m.gr;
  zahl(m.x, m.y - hoehe, dmg, krit ? '#ffd23f' : '#ffffff', krit ? 1.5 : 1.05, krit);
  for (let i = 0; i < (krit ? 9 : 4); i++) funke(m.x, m.y - 0.3, dx / d * 3 + (Math.random() - 0.5) * 4, dy / d * 3 + (Math.random() - 0.5) * 4, 0.3, 0.1, krit ? FN.gelb : FN.weiss, 0, 0.4, 2);
  if (m.puppe) { S.ton(krit ? 'krit' : 'treffer'); return; }
  m.leben -= dmg;
  if (!m.wach) { m.wach = true; m.schlaeft = false; }
  fx('funken', m.x, m.y - 0.4 * m.gr, { s: krit ? 0.8 : 0.5, dauer: 0.3 });
  if (krit) { stoss(S.kompass, KOMPASS.ereignis.krit.e, KOMPASS.ereignis.krit.s); ruck(0.12); S.ton('krit'); S.hitstop = Math.max(S.hitstop || 0, 0.045); } else S.ton('treffer');
  if (m.leben <= 0) monsterStirbt(m);
}
function monsterStirbt(m) {
  const h = S.held, w = S.werte, ev = KOMPASS.ereignis;
  m.tot = 0.0001; m.leben = 0;
  if (m.d.objekt) { explosion(m.x, m.y - 0.3, 24, m.id === 'ei' ? FN.weiss : FN.hellblau, 4, 0.12, 0.6); fx('glanz', m.x, m.y - 0.4, { s: 0.8, dauer: 0.4 }); ruck(0.15); S.ton('tod'); return; }
  const farbe = m.boss ? FN.gold : m.elite ? FN.gold : FN.gelb;
  explosion(m.x, m.y - 0.3, m.boss ? 70 : 18, farbe, m.boss ? 7 : 4, 0.13, 0.8);
  explosion(m.x, m.y - 0.3, 8, FN.weiss, 3, 0.08, 0.5);
  const n = m.boss ? 40 : m.elite ? 18 : 9;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 3; funke(m.x, m.y - 0.3, Math.cos(a) * v, Math.sin(a) * v, 1.4, 0.11, i % 3 ? FN.schwung : FN.hellblau, 1); }
  ruck(m.boss ? 0.5 : m.elite ? 0.25 : 0.14); S.hitstop = m.boss ? 0.2 : 0.055;
  fx('rauch', m.x, m.y - 0.4 * m.gr, { s: 0.9 * m.gr, dauer: 0.6, add: false });
  S.ton(m.boss ? 'bossTod' : 'tod');
  // EP
  const unter = h.level - m.l - HELD.epUnterLevel;
  const ep = Math.round(m.ep * (unter > 0 ? Math.max(0.1, 1 - 0.2 * unter) : 1) * (1 + w.ep));
  zahl(m.x, m.y - 1.1 * m.gr, '+' + ep + ' EP', '#8ef0ff', 0.75, false, 1.1);
  gibEp(ep);
  // Kompass
  const sieg = m.elite || m.boss ? ev.siegElite : ev.sieg;
  stoss(S.kompass, sieg.e, sieg.s, w.zuege, 'sieg');
  if (h.sauberT > 5) stoss(S.kompass, ev.sauber.e, ev.sauber.s);
  if (S.serie.t > 0) {
    S.serie.n++;
    stoss(S.kompass, 0, ev.serie.s * S.serie.n);
    if (S.serie.n >= 2) zahl(h.x, h.y - 1.4, 'Serie ×' + (S.serie.n + 1), '#ffd23f', 0.9, false, 1);
  } else S.serie.n = 0;
  S.serie.t = 4;
  // Buch, Prüfung
  h.buch.besiegt[m.id] = (h.buch.besiegt[m.id] || 0) + 1;
  pruefungZaehle(m);
  beuteFallen(m);
  if (m.weltboss) { weltbossBesiegt(); bossLeeren(); S.boss = null; S.aus('boss', null); h.bosse[m.id] = (h.bosse[m.id] || 0) + 1; S.aus('banner', { titel: m.name + ' ist besiegt!', unter: 'Der Weltboss kehrt später zurück.', farbe: '#ffd23f' }); saeule(m.x, m.y, '255,220,120', 2); return; }
  if (m.boss) {
    h.bosse[m.id] = (h.bosse[m.id] || 0) + 1;
    bossLeeren(); for (const o of S.monster) if (o.d.objekt && !o.tot) o.tot = 0.0001;
    S.boss = null; S.aus('boss', null);
    S.aus('banner', { titel: m.name + ' ist besiegt!', unter: 'Ein Tor nach draußen ist offen.', farbe: '#ffd23f' });
    S.karte.objekte.push({ art: 'treppe', ziel: 'raus', bild: 'portalStern', x: m.x + 1.5, y: m.y });
    S.karte.objekte.push({ art: 'truhe', x: m.x - 1.5, y: m.y, offen: false, gross: true });
    S.karte.lichter.push({ x: m.x + 1.5, y: m.y, r: 3, farbe: '160,140,255', flacker: 0.2 });
    saeule(m.x, m.y, '255,220,120', 2);
  }
}
export function gibEp(n) {
  const h = S.held;
  if (h.level >= MAX_LEVEL) return;
  h.ep += n;
  while (h.level < MAX_LEVEL && h.ep >= epBis(h.level)) { h.ep -= epBis(h.level); h.level++; levelAuf(); }
}
function levelAuf() {
  const h = S.held, ev = KOMPASS.ereignis;
  h.punkte = (h.punkte || 0) + PUNKTE_JE_LEVEL;
  if (h.klasse !== 'neuling' && h.level >= 3) h.sp = (h.sp || 0) + 1;   // 1 Punkt je Level ab Level 3 (Klasse)
  neuWerte(); h.leben = S.werte.leben;
  saeule(h.x, h.y, '255,240,170', 1.6); ring(h.x, h.y, 2.5, '#ffe27a', 0.7, 0.2); fx('lichtsaeule', h.x, h.y - 1.5, { s: 1.4, dauer: 1.1 });
  explosion(h.x, h.y - 0.4, 36, FN.gold, 5, 0.12, 1);
  blitz('255,240,190', 0.45); ruck(0.15);
  stoss(S.kompass, ev.level.e, ev.level.s);
  let unter = '+' + PUNKTE_JE_LEVEL + ' Punkte für deine Eigenschaften (Tasche)';
  if (h.klasse !== 'neuling') unter = '+1 Fertigkeitspunkt und +' + PUNKTE_JE_LEVEL + ' Eigenschaftspunkte';
  if (h.klasse === 'neuling' && h.level === PRUEFUNG_LEVEL) unter = 'Jetzt kannst du in der Akademie eine Prüfung machen!';
  S.aus('banner', { titel: 'Level ' + h.level + '!', unter, farbe: '#ffe27a' });
  S.ton('levelup');
}

export function schadeHeld(roh, m) {
  const h = S.held, w = S.werte;
  if (h.tot) return;
  if (h.schutz > 0) { ausgewichen(); return; }
  if (Math.random() < w.ausweichen) { ausgewichen(); return; }
  let dmg = roh * (0.85 + Math.random() * 0.3) * (1 - w.schutz) * (1 - w.abwehr);
  let geblockt = false;
  if (w.block > 0 && Math.random() < w.block) { dmg *= 0.5; geblockt = true; }
  dmg = Math.max(1, Math.round(dmg));
  if (geblockt) zahl(h.x, h.y - 1.3, 'Geblockt', '#c0d8ff', 0.7);
  if (h.schild > 0) { const ab = Math.min(h.schild, dmg); h.schild -= ab; dmg -= ab; zahl(h.x, h.y - 1, ab ? 'Schild' : '', '#7fd3ff', 0.7); if (dmg <= 0) return; }
  h.leben -= dmg; h.getroffenT = 0; h.sauberT = 0; h.rastet = false;
  if (!h.anim) h.anim = { name: 'hurt', t: 0, dauer: 0.22 };
  zahl(h.x, h.y - 0.9, '−' + dmg, '#ff5a5a', 1.05);
  blitz('255,40,40', Math.min(0.4, 0.12 + dmg / w.leben)); ruck(0.12);
  if (m) { const dx = h.x - m.x, dy = h.y - m.y, d = Math.hypot(dx, dy) || 1; bewege(S.karte, h, dx / d * 0.18, dy / d * 0.18); }
  const ev = KOMPASS.ereignis.treffer, f = dmg / w.leben;
  stoss(S.kompass, ev.e + ev.f * f, ev.s - ev.f * f, w.zuege, 'treffer');
  S.ton('aua');
  if (h.leben <= 0) {
    h.leben = 0; h.tot = 0.001;
    explosion(h.x, h.y, 30, FN.weiss, 3, 0.1, 1);
    S.aus('banner', { titel: 'Besiegt', unter: 'Du kehrst zur Akademie zurück.', farbe: '#9fd0ff' });
    S.ton('niederlage');
  }
}
let ausgewichenT = 0;
function ausgewichen() {
  if (S.zeit - ausgewichenT < 0.25) return;
  ausgewichenT = S.zeit;
  const h = S.held, ev = KOMPASS.ereignis.ausgewichen;
  stoss(S.kompass, ev.e, ev.s);
  zahl(h.x, h.y - 1, 'Ausgewichen!', '#9ff5c0', 0.8);
}

// ---------- Monster ----------
function monsterAlle(dt) {
  const h = S.held, k = S.karte;
  let nah = 0;
  for (let i = S.monster.length - 1; i >= 0; i--) {
    const m = S.monster[i];
    if (m.tot) { m.tot += dt; if (m.tot > 0.45) S.monster.splice(i, 1); continue; }
    monsterSchritt(m, dt, h, k);
    if (!m.puppe && Math.hypot(m.x - h.x, m.y - h.y) < 3) nah++;
  }
  S.nahGegner = nah;
  // auseinanderschieben
  const L = S.monster;
  for (let i = 0; i < L.length; i++) {
    const a = L[i]; if (a.tot || a.puppe || !a.wach) continue;
    for (let j = i + 1; j < L.length; j++) {
      const b = L[j]; if (b.tot || b.puppe) continue;
      const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r; if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
      const d = Math.hypot(dx, dy) || 0.01; if (d >= min) continue;
      const p = (min - d) * 0.5, nx = dx / d * p, ny = dy / d * p;
      if (!a.boss) bewege(k, a, -nx, -ny); if (!b.boss) bewege(k, b, nx, ny);
    }
  }
}
function lauf(m, zx, zy, v, dt, k) {
  const dx = zx - m.x, dy = zy - m.y, d = Math.hypot(dx, dy); if (d < 0.01) return;
  let mx = dx / d, my = dy / d;
  if (m.klemmt > 0) { m.klemmt -= dt; const s = m.klemmSeite; const ox = mx; mx = -my * s; my = ox * s; }
  const b = bewege(k, m, mx * v * dt, my * v * dt);
  if (b === 3 && m.klemmt <= 0) { m.klemmt = 0.5; m.klemmSeite = Math.random() < 0.5 ? 1 : -1; }
  if (Math.abs(mx) > 0.2) m.blick = mx > 0 ? 1 : -1;
}
function reichweite(m) { return m.r + 0.3 + 0.45 + 0.15 * m.gr; }
function monsterSchritt(m, dt, h, k) {
  m.phase += dt; if (m.flash > 0) m.flash -= dt; if (m.erscheinen > 0) m.erscheinen -= dt;
  if (m.kx || m.ky) { bewege(k, m, m.kx * dt, m.ky * dt); const f = Math.exp(-dt * 10); m.kx *= f; m.ky *= f; if (Math.abs(m.kx) + Math.abs(m.ky) < 0.05) { m.kx = 0; m.ky = 0; } }
  if (m.puppe) { m.wackel = Math.max(0, m.wackel - dt); return; }
  if (m.d.objekt) return;
  if (m.unsichtbar > 0) { m.unsichtbar -= dt; }
  if (m.betaeubt > 0) { m.betaeubt -= dt; return; }
  const d = m.d, dx = h.x - m.x, dy = h.y - m.y, dist = Math.hypot(dx, dy);
  const dungeon = GEBIETE[S.gebiet].art === 'dungeon';
  // aufwachen
  if (!m.wach) {
    const aggro = m.boss ? 7.5 : 6;
    if (!h.tot && dist < aggro && (!dungeon || sicht(k, m.x, m.y, h.x, h.y))) {
      m.wach = true; m.schlaeft = false; m.zustand = 'jagd'; m.cd = Math.max(m.cd, 0.4);
      if (m.boss) { S.boss = m; S.aus('boss', m); S.ton('boss'); ruck(0.3); }
      zahl(m.x, m.y - 0.7 - 0.3 * m.gr, '!', '#ff9a5a', 1.1, false, 0.6);
      if (!m.boss) alarm(m, dungeon);
    } else {
      if (m.schlaeft) return;
      m.wt -= dt;
      if (m.wt <= 0) { m.wt = 2 + Math.random() * 3; m.wx = m.heimX + (Math.random() - 0.5) * 5; m.wy = m.heimY + (Math.random() - 0.5) * 5; }
      if (Math.hypot(m.wx - m.x, m.wy - m.y) > 0.3) lauf(m, m.wx, m.wy, d.v * 0.35, dt, k);
      return;
    }
  }
  if (h.tot || (dist > 16 && !m.boss)) { m.wach = false; m.zustand = 'jagd'; return; }
  m.cd -= dt;
  if (m.eigen.indexOf('heiler') >= 0) { m.ruhig += dt; if (m.ruhig > 2 && m.leben < m.max) { m.leben = Math.min(m.max, m.leben + m.max * ELITE_EIGEN.heiler.regen * dt); if (Math.random() < 0.1) funke(m.x, m.y - 0.3, 0, 0, 0.8, 0.1, FN.gruen, 2, 0.3); } }
  const tempo = m.v * (m.zorn ? 1.25 : 1) * (m.elite ? 1.08 : 1);
  if (Math.abs(dx) > 0.1) m.blick = dx > 0 ? 1 : -1;
  const art = m.boss ? 'boss' : d.art;
  const reich = reichweite(m);
  switch (m.zustand) {
    case 'ausholen':
      m.t -= dt;
      if (m.t <= 0) {
        m.zustand = 'jagd'; m.cd = (art === 'flitzer' ? 0.9 : 1.2) * (m.zorn ? 0.75 : 1) * m.takt;
        if (dist < reich + 0.35) schadeHeld(m.schaden * (m.boss ? eckeMal(m) : 1), m);
        if (art === 'flitzer') { m.zustand = 'weg'; m.t = 0.6; }
        m.stoss = 0.12;
      }
      return;
    case 'weg':
      m.t -= dt; lauf(m, m.x - dx, m.y - dy, tempo, dt, k); if (m.t <= 0) m.zustand = 'jagd'; return;
    case 'zielen':
      m.t -= dt;
      if (m.t <= 0) { m.zustand = 'jagd'; m.cd = 2 + Math.random() * 0.8; monsterSchuss(m, Math.atan2(dy, dx), 0); }
      return;
    case 'anlauf':
      m.t -= dt;
      if (m.t <= 0) { m.zustand = 'rennen'; m.t = 0.55; m.traf = false; }
      return;
    case 'rennen': {
      m.t -= dt;
      const b = bewege(k, m, m.rx * tempo * 3.4 * dt, m.ry * tempo * 3.4 * dt);
      if (!m.traf && dist < m.r + h.r + 0.25) { m.traf = true; schadeHeld(m.schaden * 1.5, m); }
      if (Math.random() < 0.5) funke(m.x, m.y, 0, 0, 0.35, 0.12, FN.grau, 3, 0.05);
      if (m.t <= 0 || b) { m.zustand = 'erholen'; m.t = 0.8; }
      return;
    }
    case 'erholen':
      m.t -= dt; if (m.t <= 0) { m.zustand = 'jagd'; m.cd = 1.6; } return;
    case 'stampfen':
      m.t -= dt;
      if (m.t <= 0) {
        m.zustand = 'jagd'; m.cd = 0.8;
        ring(m.x, m.y, 2.8, '#ffb070', 0.45, 0.3); ruck(0.4); explosion(m.x, m.y, 26, FN.orange, 5, 0.12, 0.7);
        if (dist < 2.8 + h.r) schadeHeld(m.schaden * 1.6, m);
        S.ton('stampf');
      }
      return;
  }
  // Zustand 'jagd'
  if (art === 'boss') {
    if (BOSSE[m.id]) { if (bossKI(m, dt, dist)) return; }
    else {
      if (!m.zorn && m.leben < m.max * 0.3) { m.zorn = true; S.aus('meldung', { text: m.name + ' wird wütend!', farbe: '#ff6a4a' }); }
      m.spezialCd -= dt;
      if (m.spezialCd <= 0 && dist < 5) { m.spezialCd = m.zorn ? 4.5 : 6.5; m.zustand = 'stampfen'; m.t = 1.0; return; }
    }
  }
  if (art === 'fern') {
    if (dist < 3.2) lauf(m, m.x - dx, m.y - dy, tempo, dt, k);
    else if (dist > 5.5) lauf(m, h.x, h.y, tempo, dt, k);
    else { const s = Math.sin(m.phase * 0.7) > 0 ? 1 : -1; lauf(m, m.x - dy * s, m.y + dx * s, tempo * 0.4, dt, k); }
    if (m.cd <= 0 && dist < 7.5 && (!dungeon || sicht(k, m.x, m.y, h.x, h.y))) { m.zustand = 'zielen'; m.t = 0.5; m.cd *= m.takt; }
    return;
  }
  if (art === 'stuermer' && dist > 2 && dist < 5 && m.cd <= 0 && sicht(k, m.x, m.y, h.x, h.y)) {
    m.zustand = 'anlauf'; m.t = 0.75; m.rx = dx / dist; m.ry = dy / dist; S.ton('schuss'); return;
  }
  if (dist < reich) {
    if (m.cd <= 0) { m.zustand = 'ausholen'; m.t = art === 'flitzer' ? 0.28 : art === 'boss' ? 0.55 : 0.42; }
    return;
  }
  if (art === 'flitzer') {
    const s = Math.sin(m.phase * 5) * 0.9;
    lauf(m, h.x - dy / dist * s * 2, h.y + dx / dist * s * 2, tempo, dt, k);
  } else {
    // Rudel: Sind schon andere nah am Helden, kommen sie von verschiedenen Seiten und kreisen ihn ein
    let zx = h.x, zy = h.y;
    if (S.nahGegner >= 1 && dist < 5.5 && dist > reich * 0.9) { const a = Math.atan2(-dy, -dx) + m.flanke; zx = h.x + Math.cos(a) * reich * 0.85; zy = h.y + Math.sin(a) * reich * 0.85; }
    lauf(m, zx, zy, tempo, dt, k);
  }
}
// Ein Monster bemerkt den Helden und ruft Freunde in der Nähe
function alarm(m, dungeon) {
  const k = S.karte; let n = 0;
  for (const o of S.monster) {
    if (o === m || o.wach || o.tot || o.puppe || o.d.objekt || o.boss || n >= 4) continue;
    const d = Math.hypot(o.x - m.x, o.y - m.y); if (d > 6.5) continue;
    if (dungeon && !sicht(k, m.x, m.y, o.x, o.y)) continue;
    o.wach = true; o.schlaeft = false; o.zustand = 'jagd'; o.cd = 0.5 + n * 0.25; n++;
    zahl(o.x, o.y - 0.7 - 0.3 * o.gr, '!', '#ff9a5a', 0.9, false, 0.5);
  }
  if (n) S.ton('schrei');
}
export function monsterSchuss(m, a, mal) {
  const v = 6.5, bild = m.d.geschoss || 'stich';
  S.geschosse.push({ von: 'm', x: m.x, y: m.y - 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.2, ttl: 2.2, bild, dmg: m.schaden * (mal || 1), m, t: 0 });
  S.ton('schuss');
}

// ---------- Geschosse ----------
function geschosseSchritt(dt) {
  const k = S.karte, h = S.held;
  for (let i = S.geschosse.length - 1; i >= 0; i--) {
    const p = S.geschosse[i];
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    let weg = p.t > p.ttl || istFest(k, p.x, p.y + 0.1);
    if (!weg && p.von === 'h') {
      for (const m of S.monster) {
        if (m.tot) continue;
        if (m.tot || m.flug > 0 || m.unsichtbar > 0) continue;
        if (Math.abs(m.x - p.x) < m.r + p.r && Math.abs(m.y - 0.25 - p.y) < m.r + p.r + 0.1) { if (p.treffer) p.treffer(m, p); else if (!p.explo) { const r = wurf(p.mal, m); schadeMonster(m, r.dmg, r.krit, p.x - p.vx * 0.05, p.y - p.vy * 0.05, 0.6, r.verfehlt); } weg = true; break; }
      }
    } else if (!weg && p.von === 'm') {
      if (Math.abs(h.x - p.x) < h.r + p.r && Math.abs(h.y - 0.2 - p.y) < h.r + p.r + 0.1) {
        if (h.schutz > 0) { ausgewichen(); } else { schadeHeld(p.dmg, p.m); if (p.bild === 'netz') { h.langsam = Math.max(h.langsam, 1.6); S.aus('meldung', { text: 'Du hängst im Netz!', farbe: '#e0e0ff' }); } }
        weg = true;
      }
    }
    if (p.von === 'h' && Math.random() < 0.6) funke(p.x, p.y, 0, 0, 0.25, p.bild === 'feuerball' || p.bild === 'feuerpfeil' ? 0.18 : 0.08, p.bild === 'pfeil' ? FN.grau : p.bild === 'feuerball' || p.bild === 'feuerpfeil' ? FN.orange : p.bild === 'eispfeil' || p.bild === 'eiszapfen' ? FN.eis : FN.lila, 3, 0.2);
    if (weg) {
      if (p.explo) {
        explosion(p.x, p.y, 30, FN.orange, 5, 0.14, 0.6); ring(p.x, p.y, p.explo, '#ffb050', 0.35, 0.25); ruck(0.2); S.ton('explosion'); fx('explosion', p.x, p.y - 0.4, { s: 0.9, dauer: 0.55 });
        for (const m of S.monster) if (!m.tot && Math.hypot(m.x - p.x, m.y - p.y) < p.explo + m.r) { const r = wurf(p.mal); schadeMonster(m, r.dmg, r.krit, p.x, p.y, 1.4); }
      } else explosion(p.x, p.y, 5, p.von === 'h' ? FN.weiss : FN.lila, 2, 0.08, 0.3);
      S.geschosse.splice(i, 1);
    }
  }
}

// ---------- Beute ----------
function legeBeute(x, y, art, daten) {
  const a = Math.random() * 6.28, v = 0.8 + Math.random() * 1.6;
  S.beute.push(Object.assign({ art, x, y, z: 0.3, vz: 3.5 + Math.random() * 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, sel: -1 }, daten));
}
function beuteFallen(m, truhe) {
  const h = S.held, B = BEUTE;
  const [g0, g1] = goldBeute(m.l);
  const gold = Math.round((g0 + Math.random() * (g1 - g0)) * (m.boss ? 10 : m.elite ? 3 : 1) * (1 + S.werte.gold) * (truhe ? B.truhe.gold : 1));
  const haufen = m.boss ? 6 : gold > 12 ? 2 : 1;
  for (let i = 0; i < haufen; i++) legeBeute(m.x, m.y, 'gold', { wert: Math.max(1, Math.round(gold / haufen)) });
  const glueck = S.werte.beute;
  const anzahlGeg = m.boss ? B.bossGegenstaende : truhe ? B.truhe.gegenstand : (m.elite || Math.random() < B.gegenstand * glueck ? 1 : 0);
  for (let i = 0; i < anzahlGeg; i++) {
    let klasse;
    if (h.klasse === 'neuling') klasse = rnd.wahl(['krieger', 'jaeger', 'magier']);
    else klasse = Math.random() < B.eigeneKlasse ? h.klasse : rnd.wahl(['krieger', 'jaeger', 'magier']);
    const gew = SELTENHEIT.map((s, j) => [j, s.gewicht * (m.boss || m.elite ? (j ? 3 : 0.5) : 1)]);
    const sel = rnd.gewichtet(gew);
    const typ = Math.random() < NEU_TEIL_ANTEIL ? rnd.wahl(NEUE_TEILE) : Math.random() < 0.55 ? 'waffe' : 'ruestung';
    const g = neuerGegenstand(typ, klasse, typ === 'waffe' ? waffenStufe(m.l) : typ === 'ruestung' ? ruestungStufe(m.l) : teilStufe(typ, klasse, m.l), sel, rnd);
    setVersuch(g, m);
    legeBeute(m.x, m.y, 'gegenstand', { g, sel: g.sel });
  }
  if (Math.random() < B.trank * (m.elite ? 3 : 1) || m.boss) legeBeute(m.x, m.y, 'trank', {});
  if (Math.random() < B.essen) legeBeute(m.x, m.y, 'essen', { essen: rnd.gewichtet([['apfel', 5], ['brot', 4], ['honig', 2], ['pizza', 1]]) });
  const steine = m.boss ? rnd.int(B.bossSteine[0], B.bossSteine[1]) : (Math.random() < (truhe ? B.truhe.stein : m.elite ? B.eliteStein : B.stein) * glueck ? 1 : 0);
  for (let i = 0; i < steine; i++) legeBeute(m.x, m.y, 'stein', {});
  const kc = (m.boss ? KARTEN_CHANCE.boss : m.elite ? KARTEN_CHANCE.elite : KARTEN_CHANCE.normal) * (1 + (glueck - 1) * 0.5);
  if (m.id && KARTEN[m.id] && !truhe && Math.random() < kc * (S.kartenMal || 1)) legeBeute(m.x, m.y, 'karte', { karte: m.id, sel: 2 });
  const mat = m.d && (m.d.mat || GRUPPEN_MATERIAL[m.d.gruppe]);
  if (mat) { const n = m.boss ? rnd.int(MATERIAL_CHANCE.boss[0], MATERIAL_CHANCE.boss[1]) : Math.random() < (m.elite ? MATERIAL_CHANCE.elite : MATERIAL_CHANCE.normal) * glueck ? 1 : 0; for (let i = 0; i < n; i++) legeBeute(m.x, m.y, 'material', { mat }); }
  if (m.d && draussen() && istNacht() && Math.random() < MATERIAL_CHANCE.nachtMond) legeBeute(m.x, m.y, 'material', { mat: 'mond' });
  questBeute(m);
}
// Set-Teil? Nur in der Region des Sets und für passende Plätze; Elite und Bosse öfter
function setVersuch(g, m) {
  const region = GEBIETE[S.gebiet].region;
  for (const id in SETS) {
    const st = SETS[id]; if (st.region !== region || !st.teile[g.typ]) continue;
    if (Math.random() < st.chance * (m.boss ? 4 : m.elite ? 2.5 : 1) * (S.setMal || 1)) { g.set = id; g.sel = Math.max(g.sel, 1); return; }
  }
}
function beuteSchritt(dt) {
  const h = S.held;
  for (let i = S.beute.length - 1; i >= 0; i--) {
    const b = S.beute[i];
    b.t += dt;
    if (b.z > 0 || b.vz > 0) { b.vz -= 14 * dt; b.z += b.vz * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (istFest(S.karte, b.x, b.y)) { b.x -= b.vx * dt; b.y -= b.vy * dt; } if (b.z <= 0) { b.z = 0; b.vz = b.vz < -2 ? -b.vz * 0.35 : 0; b.vx *= 0.5; b.vy *= 0.5; } continue; }
    if (b.t < 0.5 || h.tot) continue;
    const dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy);
    const magnet = b.art === 'gold' || b.art === 'stein' ? 3.2 : 2.2;
    if (d < magnet) { const v = (magnet - d + 1) * 7 * dt; b.x += dx / d * Math.min(d, v); b.y += dy / d * Math.min(d, v); }
    if (d < 0.45) { if (aufheben(b)) S.beute.splice(i, 1); else { b.x -= dx * 0.6; b.y -= dy * 0.6; b.t = -1.5; } }
  }
}
function aufheben(b) {
  const h = S.held;
  if (b.art === 'gold') { h.gold += b.wert; zahl(h.x, h.y - 1.2, '+' + b.wert + ' Gold', '#ffd84a', 0.75, false, 0.8); S.ton('gold'); return true; }
  if (b.art === 'trank') { h.traenke++; S.aus('meldung', { text: '+1 Heiltrank', farbe: '#ff8a8a' }); S.ton('beute'); return true; }
  if (b.art === 'essen') { h.essen[b.essen] = (h.essen[b.essen] || 0) + 1; S.aus('meldung', { text: '+1 ' + ESSEN[b.essen].name, farbe: '#ffe27a' }); S.ton('beute'); return true; }
  if (b.art === 'material') { h.material[b.mat] = (h.material[b.mat] || 0) + 1; S.aus('meldung', { text: '+1 ' + MATERIAL[b.mat].name, farbe: '#d8c8a0' }); S.ton('beute'); return true; }
  if (b.art === 'stein') { h.steine++; S.aus('meldung', { text: '+1 Funkenstein', farbe: '#8ef0ff' }); S.ton('selten'); stoss(S.kompass, 0, 0.04); return true; }
  if (b.art === 'karte') {
    const neu = !h.buch.karten[b.karte];
    h.kartenBesitz[b.karte] = (h.kartenBesitz[b.karte] || 0) + 1; h.buch.karten[b.karte] = true;
    S.aus('banner', { titel: 'Seltene Karte!', unter: karteName(b.karte) + (neu ? ' · neu im Buch' : ''), farbe: '#d9a0ff' });
    saeule(h.x, h.y, '200,130,255', 1.8); explosion(h.x, h.y - 0.4, 40, FN.lila, 5, 0.12, 1.2); ring(h.x, h.y, 2.2, '#c77dff', 0.7, 0.2); blitz('210,160,255', 0.4);
    stoss(S.kompass, 0, KOMPASS.ereignis.seltenBeute.s * 1.5); S.ton('karteSelten'); return true;
  }
  if (b.art === 'gegenstand') {
    if (h.inventar.length >= S.werte.plaetze) { S.aus('meldung', { text: 'Deine Tasche ist voll. Verkaufe etwas bei der Händlerin.', farbe: '#ff9a9a' }); return false; }
    h.inventar.push(b.g); b.g.neu = true;
    S.aus('meldung', { text: gegName(b.g), farbe: gegFarbe(b.g), ikon: b.g });
    if (b.g.sel >= 1) { stoss(S.kompass, 0, KOMPASS.ereignis.seltenBeute.s * (b.g.sel >= 2 ? 1.5 : 1)); S.ton('selten'); } else S.ton('beute');
    S.aus('tasche');
    return true;
  }
  return true;
}

// ---------- Tiere der Akademie ----------
function tiereSchritt(dt) {
  for (const t of S.tiere) {
    if (t.schueler || t.uebt) continue;
    t.phase += dt; t.warte -= dt;
    if (t.warte <= 0) { t.warte = 2 + Math.random() * 4; t.zx = t.x + (Math.random() - 0.5) * 4; t.zy = t.y + (Math.random() - 0.5) * 4; }
    const dx = t.zx - t.x, dy = t.zy - t.y, d = Math.hypot(dx, dy);
    t.laeuft = d > 0.2 && t.warte < 2.2;
    if (t.laeuft) { bewege(S.karte, t, dx / d * 1.1 * dt, dy / d * 1.1 * dt); if (Math.abs(dx) > 0.1) t.blick = dx > 0 ? 1 : -1; }
  }
}

// ---------- Tore, Treppen, Benutzen ----------
function ausloeser() {
  const h = S.held, k = S.karte;
  let drin = false;
  for (const o of k.objekte) {
    if (o.art === 'tor') {
      if (Math.abs(h.x - o.x) < o.bx && Math.abs(h.y - o.y) < o.by) {
        drin = true;
        const anf = GEBIETE[o.nach].anf;
        if (!S.torSperre && anf && !anfPruefen(anf).ok) {
          S.torSperre = true;
          S.aus('meldung', { text: GEBIETE[o.nach].name + ' ist verschlossen. Es fehlt: ' + anfPruefen(anf).fehlt.join(', ') + '. Schau ins Lernbuch.', farbe: '#d9a0ff', gross: true });
          const dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1; bewege(S.karte, h, dx / d * 0.6, dy / d * 0.6);
        }
        if (!S.torSperre) {
          const ziel = GEBIETE[o.nach];
          wechsel(o.nach, { von: S.gebiet, etage: 1 });
          if (ziel.art === 'dungeon') S.aus('meldung', { text: ziel.name + ' · Etage 1', farbe: '#ffd23f' });
        }
      }
    } else if (o.art === 'treppe') {
      if (Math.hypot(h.x - o.x, h.y - o.y) < 0.55) {
        drin = true;
        if (!S.torSperre) {
          if (o.ziel === 'ab') wechsel(S.gebiet, { etage: S.etage + 1 });
          else wechsel(GEBIETE[S.gebiet].raus, { von: S.gebiet });
        }
      }
    }
  }
  if (!drin) S.torSperre = false;
}
function interaktionSuchen() {
  const h = S.held; let best = null, bd = 9;
  for (const o of S.karte.objekte) {
    let r = 0, text = '';
    if (o.art === 'npc') { r = 1.8; text = 'Reden'; } else if (o.art === 'feuer') { r = 2; text = h.rastet ? 'Du rastest …' : 'Rasten'; } else if (o.art === 'truhe' && !o.offen) { r = 1.4; text = 'Öffnen'; } else if (o.art === 'fund') { r = 1.5; text = 'Aufheben'; }
    else if (o.art === 'hebel' && !S.karte.hebel[o.nr].an) { r = 1.6; text = 'Hebel ziehen'; } else if (o.art === 'riss' && !o.offen) { r = 1.7; text = 'Rissige Wand einschlagen'; }
    else if (o.art === 'brett') { r = 1.7; text = 'Anschlagbrett'; } else if (o.art === 'bett') { r = 1.3; text = h.rastet ? 'Du ruhst dich aus …' : 'Ausruhen'; }
    else if (o.art === 'lore') { r = 1.7; text = 'Lesen'; } else if (o.art === 'aussicht') { r = 1.5; text = 'Umschauen'; } else if (o.art === 'schrein') { r = 1.9; text = 'Beten'; } else if (o.art === 'reisestein') { r = 1.9; text = 'Reisen'; } else continue;
    const d = Math.hypot(h.x - o.x, h.y - o.y);
    if (d < r && d < bd) { bd = d; best = { o, text }; }
  }
  const alt = S.interaktion;
  S.interaktion = best;
  if ((alt && alt.o) !== (best && best.o) || (alt && best && alt.text !== best.text)) S.aus('interaktion', best);
}
export function benutze() {
  const i = S.interaktion; if (!i) return;
  const o = i.o, h = S.held;
  if (o.art === 'npc') { if (Math.abs(o.x - h.x) > 0.1) h.blickX = Math.sign(o.x - h.x); S.aus('dialog', o); S.ton('klick'); }
  else if (o.art === 'feuer' || o.art === 'bett') { raste(); }
  else if (o.art === 'brett') { S.aus('dialog', { art: 'brett', name: 'Anschlagbrett', bild: 'karteBild' }); }
  else if (o.art === 'hebel') { const hb = S.karte.hebel[o.nr]; hb.an = true; gitterSetzen(S.karte, hb.gitter, false); ruck(0.2); S.ton('truhe'); S.aus('meldung', { text: 'Klack! Irgendwo öffnet sich ein Gitter.', farbe: '#ffd23f', gross: true }); S.aus('interaktion', null); }
  else if (o.art === 'riss') { o.offen = true; const k = S.karte, i = Math.floor(o.y) * k.b + Math.floor(o.x); k.fest[i] = 0; k.typ[i] = 1; k.version = (k.version || 0) + 1; explosion(o.x, o.y, 40, FN.grau, 5, 0.14, 0.8); fx('rauch', o.x, o.y - 0.4, { s: 1.4, dauer: 0.7, add: false }); ruck(0.35); S.ton('stampf'); S.aus('banner', { titel: 'Ein Geheimraum!', unter: 'Hinter der Wand liegt etwas verborgen.', farbe: '#8ef0ff' }); }
  else if (benutzeObjekt(o)) { /* Lore, Aussicht, Schrein, Reisestein */ }
  else if (o.art === 'fund') {
    const q = h.quests[o.quest]; if (q) q.n = 1;
    S.karte.objekte.splice(S.karte.objekte.indexOf(o), 1); S.interaktion = null; S.aus('interaktion', null);
    explosion(o.x, o.y, 30, FN.gold, 3, 0.1, 1); S.ton('selten');
    S.aus('meldung', { text: 'Gefunden: ' + QUESTS[o.quest].ding + '! Bring es zurück.', farbe: '#ffd23f', gross: true }); S.aus('pruefung');
  }
  else if (o.art === 'truhe') {
    o.offen = true; S.ton('truhe');
    const g = GEBIETE[S.gebiet], l = Array.isArray(g.stufe) ? (g.art === 'feld' ? g.stufe[1] : g.stufe[0] + (S.etage - 1) + 1) : 1;
    beuteFallen({ x: o.x, y: o.y + 0.6, l, boss: false, elite: !!o.gross || !!o.versteckt, d: null }, !o.gross);
    if (o.versteckt) { o.versteckt = false; entdecke(o.geheim, 'Eine versteckte Truhe!'); }
    explosion(o.x, o.y, 20, FN.gold, 3, 0.1, 0.8);
  }
}
export function raste() {
  const h = S.held;
  h.rastet = true; S.kompass.muede = 0;
  S.aus('meldung', { text: 'Du rastest am Feuer. Laufen beendet die Rast.', farbe: '#ffcf8a' });
  S.aus('interaktion', S.interaktion && Object.assign(S.interaktion, { text: 'Du rastest …' }));
}

// ---------- Schmied und Laden ----------
export function aufwerten(g) {
  const h = S.held;
  if (!g || g.typ !== 'waffe') return { ok: false, grund: 'Nur Waffen.' };
  if (g.klasse === 'neuling') return { ok: false, grund: 'Das Übungsschwert lohnt sich nicht. Erst mit deiner Klasse.' };
  if (g.plus >= MAX_PLUS) return { ok: false, grund: 'Mehr geht nicht: +10.' };
  const steine = aufwertSteine(g.plus), gold = aufwertGold(g.plus, g.t);
  if (h.steine < steine) return { ok: false, grund: 'Dir fehlen Funkensteine.' };
  if (h.gold < gold) return { ok: false, grund: 'Dir fehlt Gold.' };
  h.steine -= steine; h.gold -= gold;
  const chance = AUFWERT_CHANCE[g.plus];
  const gelingt = Math.random() * 100 < chance || S.test === 'sicher';
  if (gelingt) { g.plus++; stoss(S.kompass, 0, KOMPASS.ereignis.aufwertJa.s); S.ton('aufwertJa'); }
  else { stoss(S.kompass, 0, KOMPASS.ereignis.aufwertNein.s); S.ton('aufwertNein'); }
  neuWerte();
  return { ok: true, gelungen: gelingt, plus: g.plus };
}
export function karteEinsetzen(g, karte) {
  const h = S.held;
  if (!g) return false;
  if (g.karten.length >= SELTENHEIT[g.sel].plaetze || !(h.kartenBesitz[karte] > 0)) return false;
  h.kartenBesitz[karte]--; g.karten.push(karte); neuWerte(); S.ton('aufwertJa');
  return true;
}
export function anlegen(g) {
  const h = S.held;
  if (!passt(h, g)) return false;
  const i = h.inventar.indexOf(g); if (i < 0) return false;
  const slot = g.typ;
  const alt = h[slot]; h[slot] = g; h.inventar.splice(i, 1);
  if (alt && alt.klasse !== 'neuling') h.inventar.push(alt);
  const anteil = h.leben / S.werte.leben; neuWerte(); h.leben = Math.max(1, Math.round(anteil * S.werte.leben));
  S.ton('anlegen');
  return true;
}
export function verkaufen(g, preis) {
  const h = S.held, i = h.inventar.indexOf(g); if (i < 0) return false;
  h.inventar.splice(i, 1); h.gold += preis; S.ton('gold'); return true;
}
export function kaufen(was) {
  const h = S.held, preis = was === 'trank' ? TRANK.preis : ESSEN[was].preis;
  if (h.gold < preis) return false;
  h.gold -= preis;
  if (was === 'trank') h.traenke++; else h.essen[was] = (h.essen[was] || 0) + 1;
  S.ton('gold');
  return true;
}
export function schmiedGeschenk() { const h = S.held; if (h.schmiedGeschenk) return false; h.schmiedGeschenk = true; h.steine += 2; return true; }

// ---------- Meisterstücke (beste Ausrüstung, Lern-Schranke) ----------
export function meisterstueck(id) {
  const h = S.held, M = MEISTERSTUECKE.find((x) => x.id === id);
  if (!M || h.klasse === 'neuling') return { ok: false, grund: 'Erst mit einer Klasse.' };
  const a = anfPruefen(M.anf); if (!a.ok) return { ok: false, grund: 'Es fehlt: ' + a.fehlt.join(', ') };
  if (h.gold < M.gold || h.steine < M.steine) return { ok: false, grund: 'Dir fehlen Gold oder Funkensteine.' };
  if (h.inventar.length >= S.werte.plaetze) return { ok: false, grund: 'Deine Tasche ist voll.' };
  h.gold -= M.gold; h.steine -= M.steine;
  const g = neuerGegenstand(M.typ, h.klasse, M.t, M.sel, rnd); g.lv = Math.min(g.lv, M.anf.level || g.lv); g.meister = M.name;
  h.inventar.push(g); S.ton('aufwertJa');
  return { ok: true, g };
}

// ---------- Nebenaufgaben ----------
export const questGeber = (o) => (o.rolle === 'meister' ? 'meister_' + o.klasse : o.rolle);
export function questAnnehmen(id) {
  const h = S.held; if (!QUESTS[id] || h.quests[id] || h.questsFertig[id]) return false;
  h.quests[id] = { n: 0 };
  S.aus('meldung', { text: 'Neue Aufgabe: ' + QUESTS[id].name, farbe: '#ffd23f', gross: true });
  questFunde(); S.aus('pruefung'); return true;
}
export const questFertig = (id) => { const q = S.held.quests[id], Q = QUESTS[id]; return !!q && q.n >= (Q.n || 1); };
export function questAbgeben(id) {
  const h = S.held, Q = QUESTS[id]; if (!questFertig(id)) return false;
  delete h.quests[id]; h.questsFertig[id] = true;
  const L = Q.lohn; let text = '';
  if (L.gold) { h.gold += L.gold; text += '+' + L.gold + ' Gold '; }
  if (L.steine) { h.steine += L.steine; text += '+' + L.steine + ' Funkensteine '; }
  if (L.traenke) { h.traenke += L.traenke; text += '+' + L.traenke + ' Heiltränke '; }
  if (L.essen) for (const e in L.essen) { h.essen[e] = (h.essen[e] || 0) + L.essen[e]; text += '+' + L.essen[e] + ' ' + ESSEN[e].name + ' '; }
  if (L.gegenstand && h.klasse !== 'neuling') { const g = neuerGegenstand(Math.random() < 0.5 ? 'waffe' : 'ruestung', h.klasse, waffenStufe(h.level + 1), 1, rnd); h.inventar.push(g); text += '+ ' + gegName(g) + ' '; }
  if (L.ep) gibEp(L.ep);
  S.aus('banner', { titel: 'Aufgabe erledigt!', unter: text.trim() + (L.ep ? ' · +' + L.ep + ' EP' : ''), farbe: '#ffd23f' });
  S.ton('truhe'); S.aus('pruefung');
  return true;
}
function questBeute(m) {
  const h = S.held; if (!m.id) return;
  for (const id in h.quests) {
    const Q = QUESTS[id], q = h.quests[id];
    if (!Q.monster || Q.monster.indexOf(m.id) < 0 || q.n >= Q.n) continue;
    if (Q.art === 'hole') { if (Math.random() < Q.chance) { q.n++; S.aus('meldung', { text: '+1 ' + Q.ding + ' (' + q.n + '/' + Q.n + ')', farbe: '#ffd23f' }); } }
    else q.n++;
    if (q.n >= Q.n) S.aus('meldung', { text: 'Aufgabe „' + Q.name + '“ geschafft! Zurück zur Akademie.', farbe: '#ffd23f' });
    S.aus('pruefung');
  }
}
function questFunde() {
  const h = S.held, k = S.karte; if (!k) return;
  for (const id in h.quests) {
    const Q = QUESTS[id]; if (Q.art !== 'finde' || Q.gebiet !== S.gebiet || h.quests[id].n >= 1) continue;
    if (k.objekte.some((o) => o.art === 'fund' && o.quest === id)) continue;
    const orte = k.spawns.filter((p) => p.tiefe > 0.7), p = orte[(id.length * 7) % Math.max(1, orte.length)] || k.spawns[0];
    k.objekte.push({ art: 'fund', quest: id, x: p.x, y: p.y, bild: id === 'klinge' ? 'iSchwert3' : 'rune' });
  }
}

// ---------- Leben in der Akademie: Leute gehen umher, Schüler laufen zwischen den Häusern ----------
// Leute auf der Karte (aus k.wege, k.schueler, k.sitzende, k.uebende): Schüler gehen zwischen Wegpunkten und Türen
// (an einer Tür verschwinden sie kurz und kommen woanders heraus), andere sitzen an Tischen, Übende trainieren.
function schuelerErzeugen() {
  const k = S.karte, W = k.wege || [], basis = S.gebiet.length * 7;
  for (let i = 0; i < (k.schueler || 0) && W.length; i++) {
    const w = W[(i * 3 + 1) % W.length];
    S.tiere.push({ schueler: true, puppe: { haar: basis + i }, x: w[0] + (rnd.next() - 0.5), y: w[1] + (rnd.next() - 0.5) * 0.5, r: 0.28, zx: w[0], zy: w[1], warte: rnd.next() * 4, blick: 1, phase: rnd.next() * 6, wipp: 0, laeuft: false, drin: 0 });
  }
  (k.sitzende || []).forEach((p, i) => S.tiere.push({ schueler: true, sitzt: true, puppe: { haar: basis + 20 + i }, x: p.x, y: p.y, r: 0.2, zx: p.x, zy: p.y, blick: p.blick, phase: rnd.next() * 6 }));
  (k.uebende || []).forEach((p, i) => S.tiere.push({ uebt: true, klasse: p.klasse, nr: basis + 40 + i, x: p.x, y: p.y, r: 0.28, zx: p.x, zy: p.y, blick: p.blick, ziel: p.ziel || null, phase: i * 0.7 + rnd.next() }));
}
function leuteSchritt(dt) {
  const h = S.held, W = S.karte.wege || [];
  for (const o of S.karte.objekte) {
    if (o.art !== 'npc') continue;
    if (o.hx == null) { o.hx = o.x; o.hy = o.y; o.r = 0.28; o.zx = o.x; o.zy = o.y; o.warte = 2 + Math.random() * 4; o.phase = Math.random() * 6; }
    o.phase += dt;
    const nah = Math.hypot(h.x - o.x, h.y - o.y) < 2.6 || S.panel;
    o.laeuft = false;
    if (nah) continue;
    o.warte -= dt;
    if (o.warte <= 0) { o.warte = 3 + Math.random() * 5; o.zx = o.hx + (Math.random() - 0.5) * 2.2; o.zy = o.hy + (Math.random() - 0.5) * 1.2; }
    const dx = o.zx - o.x, dy = o.zy - o.y, d = Math.hypot(dx, dy);
    if (d > 0.1 && o.warte < 3) { bewege(S.karte, o, dx / d * 0.9 * dt, dy / d * 0.9 * dt); o.laeuft = true; o.blick = dx > 0 ? 1 : -1; }
  }
  for (const t of S.tiere) {
    if (!t.schueler && !t.uebt) continue;
    t.phase += dt;
    if (t.sitzt || t.uebt) continue;
    if (t.drin > 0) { t.drin -= dt; if (t.drin <= 0) { const tueren = W.filter((w) => w[2] === 'tuer'); const w = tueren[(Math.random() * tueren.length) | 0] || W[0]; t.x = w[0]; t.y = w[1]; t.zx = w[0]; t.zy = w[1] + 1.5; t.warte = 0; } continue; }
    if (t.laeuft) t.wipp += dt * 9;
    const dx = t.zx - t.x, dy = t.zy - t.y, d = Math.hypot(dx, dy);
    if (d < 0.3) {
      t.laeuft = false; t.warte -= dt;
      if (t.warte <= 0) {
        if (t.ziel && t.ziel[2] === 'tuer' && Math.random() < 0.7) { t.drin = 3 + Math.random() * 6; t.ziel = null; continue; }
        const w = W[(Math.random() * W.length) | 0]; if (!w) continue; t.ziel = w; t.zx = w[0] + (w[2] ? 0 : (Math.random() - 0.5) * 1.5); t.zy = w[1] + (w[2] ? 0 : (Math.random() - 0.5) * 0.8); t.warte = 2 + Math.random() * 5;
      }
      continue;
    }
    t.laeuft = true;
    const bb = bewege(S.karte, t, dx / d * 2.2 * dt, dy / d * 2.2 * dt);
    if (bb === 3) { t.zx = t.x + (Math.random() - 0.5) * 3; t.zy = t.y + (Math.random() - 0.5) * 3; t.ziel = null; }
    if (Math.abs(dx) > 0.05) t.blick = dx > 0 ? 1 : -1;
  }
}

// ---------- Hinterhalt: Gitter schließen sich, Wellen kommen, bis alle besiegt sind ----------
function hinterhaltSchritt() {
  const h = S.held, k = S.karte, g = GEBIETE[S.gebiet];
  for (const hh of k.hinterhalte) {
    if (hh.zustand === 'fertig') continue;
    if (hh.zustand === 'wartet') {
      if (h.x > hh.x0 + 1 && h.x < hh.x1 - 1 && h.y > hh.y0 + 1 && h.y < hh.y1 - 1) { hh.zustand = 'kampf'; gitterSetzen(k, hh.gitter, true); S.aus('banner', { titel: 'Hinterhalt!', unter: 'Die Gitter sind zu. Besiege alle Gegner!', farbe: '#ff6a4a' }); ruck(0.4); S.ton('boss'); hhWelle(hh, g); }
      continue;
    }
    if (hh.monster.every((m) => m.tot)) {
      hh.wellen--;
      if (hh.wellen > 0) { S.aus('meldung', { text: 'Noch eine Welle!', farbe: '#ff9a5a', gross: true }); hhWelle(hh, g); }
      else { hh.zustand = 'fertig'; gitterSetzen(k, hh.gitter, false); S.aus('banner', { titel: 'Geschafft!', unter: 'Die Gitter öffnen sich.', farbe: '#ffd23f' }); S.ton('truhe'); const cx = (hh.x0 + hh.x1) / 2, cy = (hh.y0 + hh.y1) / 2; beuteFallen({ x: cx, y: cy, l: g.stufe[0] + S.etage, boss: false, elite: true, d: null }, true); }
    }
  }
}
function hhWelle(hh, g) {
  hh.monster = [];
  const n = 4 + (hh.wellen > 1 ? 0 : 1);
  for (let i = 0; i < n; i++) {
    for (let v = 0; v < 10; v++) {
      const x = hh.x0 + 1 + rnd.next() * (hh.x1 - hh.x0 - 2), y = hh.y0 + 1 + rnd.next() * (hh.y1 - hh.y0 - 2);
      if (istFest(S.karte, x, y) || Math.hypot(x - S.held.x, y - S.held.y) < 2.5) continue;
      const m = neuesMonster(rnd.gewichtet(g.monster), x, y, g.stufe[0] + S.etage, { elite: i === 0 && hh.wellen === 1 }); m.wach = true; m.erscheinen = 0.6; hh.monster.push(m);
      fx('rauch', x, y - 0.3, { s: 0.8, dauer: 0.5, add: false }); break;
    }
  }
}

// ---------- Speichern ----------
const HALTEN = ['klasse', 'koerper', 'haar', 'haut', 'level', 'ep', 'gold', 'steine', 'traenke', 'essen', 'inventar', 'waffe', 'ruestung', 'kartenBesitz', 'buch', 'pruefung', 'bosse', 'schmiedGeschenk', 'att', 'punkte', 'stufe', 'gelernt', 'quests', 'questsFertig',
  // Etappe A (neue Felder, alte Stände werden beim Laden ergänzt)
  'nebenhand', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett', 'fert', 'sp', 'leiste', 'umverteilt', 'material', 'entdeckt', 'besucht', 'gesehen', 'spielzeit', 'weltboss', 'segen', 'heim'];
export function standDaten() {
  const h = S.held, d = { v: 1, zeit: Date.now(), held: {}, kompass: { e: S.kompass.e, s: S.kompass.s, muede: S.kompass.muede } };
  for (const n of HALTEN) d.held[n] = h[n];
  const g = GEBIETE[S.gebiet];
  d.gebiet = g.art === 'dungeon' ? g.raus : S.gebiet;
  d.von = g.art === 'dungeon' ? S.gebiet : null;
  if (g.art !== 'dungeon') { d.x = h.x; d.y = h.y; }
  return d;
}
export function ladeStand(d) {
  const h = neuerHeld({ klasse: d.held.klasse, koerper: d.held.koerper, haar: d.held.haar });
  for (const n of HALTEN) if (d.held[n] !== undefined) h[n] = d.held[n];
  h.essen = Object.assign({ apfel: 0, brot: 0, honig: 0, pizza: 0 }, h.essen || {});
  // Etappe A: alte Stände ergänzen (Fertigkeiten nach Level, Schild/Buch/Köcher, Weltkarte)
  h.material = h.material || {}; h.entdeckt = h.entdeckt || {}; h.gesehen = h.gesehen || {}; h.besucht = Object.assign({ stadt: true }, h.besucht || {});
  h.spielzeit = h.spielzeit || 0; h.segen = h.segen || 0; h.umverteilt = h.umverteilt || 0; h.heim = GEBIETE[h.heim] ? h.heim : 'stadt';
  for (const n of NEUE_TEILE) if (h[n] === undefined) h[n] = null;
  if (!d.held.fert) { if (h.klasse !== 'neuling') { klasseStart(h); if (!h.nebenhand) h.nebenhand = neuerGegenstand('nebenhand', h.klasse, 1, 0); } else { h.fert = {}; h.sp = 0; } }
  h.fert = h.fert || {}; h.sp = h.sp || 0;
  h.leiste = (Array.isArray(h.leiste) ? h.leiste : []).slice(0, 4); while (h.leiste.length < 4) h.leiste.push(null);
  h.skillCd = {}; h.buffs = {};
  if (GEBIETE[d.gebiet]) h.besucht[d.gebiet] = true;
  let maxId = 0; for (const g of h.inventar.concat([h.waffe, h.ruestung], NEUE_TEILE.map((n) => h[n]))) if (g && g.id > maxId) maxId = g.id;
  setzeNaechsteId(maxId + 1);
  S.held = h; S.kompass = neuerKompass();
  if (d.kompass) { S.kompass.e = d.kompass.e || 0; S.kompass.s = d.kompass.s || 0; S.kompass.muede = d.kompass.muede || 0; }
  neuWerte(); h.leben = S.werte.leben;
  betrete(GEBIETE[d.gebiet] ? d.gebiet : 'stadt', { von: d.von });
  if (d.x != null && !d.von && !istFest(S.karte, d.x, d.y)) { h.x = d.x; h.y = d.y; S.kamera.x = h.x; S.kamera.y = h.y; }
}
export { waffenSchaden };
