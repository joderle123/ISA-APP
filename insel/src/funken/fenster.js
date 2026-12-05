// Funkenreich: neue Fenster der Etappe A (HTML). Fertigkeitenbaum mit Linien, Weltkarte mit Reisen und Aufgaben-Markern,
// Aufgaben-Heft, Menü „Mehr“, Laden des seltenen Händlers. ui.js ruft die …Html-Funktionen und leitet Klicks an fensterAktion.
import { S, questFertig } from './spiel.js';
import { GEBIETE, REGIONEN, QUESTS, PRUEFUNGEN, WELTBOSS, MONSTER } from './daten.js';
import { FERTIGKEITEN, KLASSEN_BAUM, MAX_STUFE, LEISTE_PLAETZE, stufeVon, kannLernen, fertLernen, inLeiste, fertText, levelFuer, umverteilKosten } from './faehig.js';
import { reiseOrte, reiseKosten, kannReisen, reisen, entdeckerZahl, haendlerKaufen, tageszeit } from './reise.js';
import { weltbossStand } from './boss.js';
import { gegName, gegFarbe, gegBild, gegZeilen } from './werte.js';
import { ikon } from './atlas.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rp = (px) => Math.round(px / 16 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
export const F = { wahl: null, karteWahl: null };

// ---------- Fertigkeitenbaum ----------
export function fertigkeitenHtml(h) {
  const baum = KLASSEN_BAUM[h.klasse];
  if (!baum || !baum.liste.length) return '<p class="fr-hinweis">Fertigkeiten bekommst du mit deiner ersten Klasse. Mach die Prüfung bei einer Meisterin oder einem Meister in der Akademie.</p>';
  if (!F.wahl || FERTIGKEITEN[F.wahl].klasse !== h.klasse) F.wahl = baum.start;
  const SP = 3, ZE = 3, knoten = baum.liste.map((id) => {
    const f = FERTIGKEITEN[id], s = stufeVon(h, id), k = kannLernen(h, id), offen = f.vor.every(([v, n]) => stufeVon(h, v) >= n);
    const st = s >= MAX_STUFE ? 'voll' : s ? 'hat' : offen ? 'offen' : 'zu';
    return '<button class="fr-fk ' + st + (F.wahl === id ? ' gewaehlt' : '') + (k.ok ? ' lernbar' : '') + '" data-a="fwahl" data-id="' + id + '" style="left:' + ((f.pos[0] + 0.5) / SP * 100) + '%;top:' + ((f.pos[1] + 0.5) / ZE * 100) + '%">' +
      ikon(f.bild, rp(36)) + '<b>' + esc(f.name) + '</b><span>' + s + '/' + MAX_STUFE + (f.art === 'passiv' ? ' · dauerhaft' : '') + '</span></button>';
  }).join('');
  // Linien zwischen Voraussetzung und Fertigkeit
  let linien = '';
  for (const id of baum.liste) for (const [v, n] of FERTIGKEITEN[id].vor) {
    const a = FERTIGKEITEN[v].pos, b = FERTIGKEITEN[id].pos, ok = stufeVon(h, v) >= n;
    linien += '<line x1="' + (a[0] + 0.5) * 100 + '" y1="' + (a[1] + 0.5) * 100 + '" x2="' + (b[0] + 0.5) * 100 + '" y2="' + (b[1] + 0.5) * 100 + '" class="' + (ok ? 'an' : '') + '"/>' +
      '<text x="' + ((a[0] + b[0]) / 2 + 0.5) * 100 + '" y="' + ((a[1] + b[1]) / 2 + 0.5) * 100 + '">' + n + '</text>';
  }
  const id = F.wahl, f = FERTIGKEITEN[id], s = stufeVon(h, id), k = kannLernen(h, id);
  let detail = '<div class="fr-fdetail"><div class="fr-detail-kopf">' + ikon(f.bild, rp(48)) + '<div><h3>' + esc(f.name) + '</h3><small>' + (f.art === 'aktiv' ? 'Aktiv · lädt ' + f.lade + ' s' : 'Dauerhaft') + ' · Stufe ' + s + '/' + MAX_STUFE + '</small></div></div>';
  detail += s ? '<p><b>Jetzt:</b> ' + esc(fertText(id, s)) + '</p>' : '';
  if (s < MAX_STUFE) detail += '<p><b>Stufe ' + (s + 1) + ':</b> ' + esc(fertText(id, s + 1)) + '</p><p class="fr-klein">Ab Level ' + levelFuer(id, s + 1) + (f.vor.length ? ' · braucht ' + f.vor.map(([v, n]) => FERTIGKEITEN[v].name + ' ' + n).join(', ') : '') + '</p>';
  detail += '<div class="fr-reihe">' + (s < MAX_STUFE ? '<button class="fr-gross" data-a="flernen" data-id="' + id + '"' + (k.ok ? '' : ' disabled') + '>' + (s ? 'Verbessern' : 'Lernen') + ' (1 Punkt)</button>' : '') + '</div>';
  if (!k.ok && s < MAX_STUFE) detail += '<p class="fr-klein">' + esc(k.grund) + '</p>';
  if (f.art === 'aktiv' && s) detail += '<p class="fr-klein">In die Leiste legen:</p><div class="fr-reihe">' + [0, 1, 2, 3].map((i) => '<button class="fr-leistenplatz' + (h.leiste[i] === id ? ' an' : '') + '" data-a="fleiste" data-id="' + id + '" data-p="' + i + '">' + (i + 1) + (h.leiste[i] && h.leiste[i] !== id ? ikon(FERTIGKEITEN[h.leiste[i]].bild, rp(22)) : '') + '</button>').join('') + '</div>';
  detail += '</div>';
  return '<p class="fr-klein"><b class="' + (h.sp ? 'besser' : '') + '">' + h.sp + ' Fertigkeitspunkte</b> · 1 Punkt je Level. Umverteilen kannst du bei deiner Meisterin oder deinem Meister.</p>' +
    '<div class="fr-spalten"><div class="fr-links"><div class="fr-fbaum"><svg viewBox="0 0 300 300" preserveAspectRatio="none">' + linien + '</svg>' + knoten + '</div></div><div class="fr-rechts">' + detail + '</div></div>';
}

// ---------- Weltkarte ----------
const POS_B = 150, POS_H = 82;
export function weltkarteHtml(h, opts) {
  const ids = Object.keys(GEBIETE).filter((id) => GEBIETE[id].pos);
  const sichtbar = (id) => h.besucht[id] || h.gesehen[id];
  const ziele = {};
  for (const q in h.quests) { const Q = QUESTS[q]; if (Q && Q.ort) ziele[Q.ort] = (ziele[Q.ort] || []).concat(Q.name); }
  if (h.pruefung) ziele.wiese = (ziele.wiese || []).concat('Prüfung');
  const wb = h.weltboss; if (wb && wb.aktivBis) ziele[WELTBOSS.karte] = (ziele[WELTBOSS.karte] || []).concat(MONSTER[WELTBOSS.monster].name);
  const mx = Math.max(...ids.map((id) => GEBIETE[id].pos[0])) + 1, my = Math.max(...ids.map((id) => GEBIETE[id].pos[1])) + 1;
  const W = mx * POS_B, H = my * POS_H, P = (id) => [GEBIETE[id].pos[0] * POS_B + POS_B / 2, GEBIETE[id].pos[1] * POS_H + POS_H / 2];
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="fr-wkarte">';
  // Regionen als Flächen
  for (const r in REGIONEN) { const rs = ids.filter((id) => GEBIETE[id].region === r); if (!rs.length) continue; const xs = rs.map((id) => GEBIETE[id].pos[0]), ys = rs.map((id) => GEBIETE[id].pos[1]); svg += '<rect x="' + (Math.min(...xs) * POS_B + 4) + '" y="' + (Math.min(...ys) * POS_H + 4) + '" width="' + ((Math.max(...xs) - Math.min(...xs) + 1) * POS_B - 8) + '" height="' + ((Math.max(...ys) - Math.min(...ys) + 1) * POS_H - 8) + '" rx="16" fill="' + REGIONEN[r].farbe + '" opacity="0.13"/>'; }
  const schon = {};
  for (const id of ids) for (const t of GEBIETE[id].tore || []) {
    const k = [id, t.nach].sort().join('-'); if (schon[k] || !GEBIETE[t.nach] || !GEBIETE[t.nach].pos) continue; schon[k] = 1;
    const a = P(id), b = P(t.nach), an = sichtbar(id) && sichtbar(t.nach);
    svg += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="' + (an ? 'an' : '') + (t.rand ? '' : ' tor') + '"/>';
  }
  for (const id of ids) {
    const g = GEBIETE[id], [x, y] = P(id), da = h.besucht[id], gs = sichtbar(id), hier = S.gebiet === id || (GEBIETE[S.gebiet].art === 'dungeon' && GEBIETE[S.gebiet].raus === id && false);
    const farbe = !gs ? '#3a3550' : g.art === 'dungeon' ? '#5a3a4a' : g.ort ? '#6a5a2a' : '#2f5a3a';
    svg += '<g class="fr-wort' + (da ? ' da' : '') + (F.karteWahl === id ? ' gewaehlt' : '') + '" data-a="kwahl" data-id="' + id + '"><rect x="' + (x - 66) + '" y="' + (y - 28) + '" width="132" height="56" rx="12" fill="' + farbe + '" stroke="' + (S.gebiet === id ? '#ffd23f' : da ? 'rgba(255,230,170,0.7)' : 'rgba(255,255,255,0.2)') + '" stroke-width="' + (S.gebiet === id ? 4 : 2) + '"/>' +
      '<text x="' + x + '" y="' + (y - 4) + '" class="n">' + esc(gs ? kurz(g.name) : '???') + '</text><text x="' + x + '" y="' + (y + 17) + '" class="l">' + (gs ? (g.ort ? 'Sicherer Ort' : Array.isArray(g.stufe) ? 'Level ' + g.stufe[0] + '–' + g.stufe[1] : '') : '') + '</text></g>';
    if (ziele[id] && gs) svg += '<g class="fr-wziel"><circle cx="' + (x + 60) + '" cy="' + (y - 24) + '" r="13"/><text x="' + (x + 60) + '" y="' + (y - 18) + '">!</text></g>';
    if (hier) svg += '<circle cx="' + (x - 58) + '" cy="' + (y - 22) + '" r="10" class="fr-wich"/>';
  }
  svg += '</svg>';
  const w = F.karteWahl && GEBIETE[F.karteWahl] ? F.karteWahl : S.gebiet, g = GEBIETE[w], gs = sichtbar(w);
  let info = '<h3>' + esc(gs ? g.name : 'Unbekannt') + '</h3>';
  if (gs) {
    info += '<p class="fr-klein">' + REGIONEN[g.region].name + (Array.isArray(g.stufe) ? ' · Level ' + g.stufe[0] + '–' + g.stufe[1] : ' · sicherer Ort') + (g.art === 'dungeon' ? ' · Dungeon' + (g.etagen > 1 ? ' mit ' + g.etagen + ' Etagen' : '') : '') + '</p>';
    if (ziele[w]) info += '<p>Aufgaben hier: ' + esc(ziele[w].join(', ')) + '</p>';
    if (g.geheimnisse) { let da = 0; g.geheimnisse.forEach((x, i) => { if (h.entdeckt[w + ':' + i]) da++; }); info += '<p class="fr-klein">Geheimnisse entdeckt: ' + da + '/' + g.geheimnisse.length + '</p>'; }
    if (!h.besucht[w]) info += '<p class="fr-klein">Hier warst du noch nicht.</p>';
  }
  if (g.ort) { const r = kannReisen(w); info += '<button class="fr-gross" data-a="reisen" data-id="' + w + '"' + (r.ok ? '' : ' disabled') + '>Reisen · ' + reiseKosten(w) + ' Gold</button>' + (r.ok ? '' : '<p class="fr-klein">' + esc(r.grund) + '</p>'); }
  const orte = reiseOrte().filter((id) => h.besucht[id] && id !== S.gebiet);
  const reise = orte.length ? '<p class="fr-klein">Schnell reisen (Gold):</p><div class="fr-reihe">' + orte.map((id) => { const r = kannReisen(id); return '<button class="fr-gross zweit" data-a="reisen" data-id="' + id + '"' + (r.ok ? '' : ' disabled') + '>' + esc(kurz(GEBIETE[id].name)) + ' · ' + reiseKosten(id) + '</button>'; }).join('') + '</div>' : '';
  const tz = Math.floor(tageszeit());
  return '<p class="fr-klein">Du bist hier: <b>' + esc(GEBIETE[S.gebiet].name) + '</b> · ' + tz + ' Uhr' + (S.wetter.art !== 'klar' ? ' · ' + (S.wetter.art === 'regen' ? 'Regen' : 'Nebel') : '') + (opts && opts.reisen ? ' · Der Reisestein summt leise.' : '') + '</p>' +
    '<div class="fr-spalten"><div class="fr-links breit">' + svg + '</div><div class="fr-rechts">' + info + reise + '</div></div>';
}
const kurz = (n) => n.replace('Akademie ', '').replace('Waldlager ', '');

// ---------- Aufgaben-Heft ----------
export function aufgabenHtml(h) {
  const zeilen = [];
  if (h.pruefung) { const P = PRUEFUNGEN[h.pruefung.klasse], p = h.pruefung; zeilen.push(['Prüfung bei ' + P.meister, p.n + '/' + P.n + ' ' + P.zielText + ' · ' + P.elite.name + (p.elite ? ' ✓' : ' fehlt'), 'Nebelwiese Nord', p.n >= P.n && p.elite]); }
  for (const id in h.quests) { const Q = QUESTS[id], q = h.quests[id]; zeilen.push([Q.name, questFertig(id) ? 'Geschafft! Hol dir die Belohnung.' : Q.art === 'finde' ? 'Suche: ' + Q.ding : (Q.art === 'boss' ? 'Besiege ' + MONSTER[Q.monster[0]].name : q.n + '/' + Q.n + (Q.ding ? ' ' + Q.ding : ' besiegt')), Q.ort ? GEBIETE[Q.ort].name : '', questFertig(id), Q.text]); }
  const liste = zeilen.length ? zeilen.map(([n, st, ort, fertig, text]) => '<div class="fr-aufgabe' + (fertig ? ' fertig' : '') + '"><b>' + esc(n) + '</b><span>' + esc(st) + '</span>' + (ort ? '<small>Ort: ' + esc(ort) + '</small>' : '') + (text ? '<small>' + esc(text) + '</small>' : '') + '</div>').join('') : '<p class="fr-hinweis">Du hast gerade keine Aufgaben. Sprich mit den Leuten in der Akademie und in Moosheim.</p>';
  const fertig = Object.keys(h.questsFertig).length;
  const entd = Object.keys(REGIONEN).map((r) => { const z = entdeckerZahl(r); return '<p>' + REGIONEN[r].name + ': <b>' + z.da + '/' + z.alle + '</b> Geheimnisse</p>'; }).join('');
  const wb = weltbossStand(h), rest = Math.max(0, Math.round((wb.naechste - h.spielzeit) / 60));
  const weltboss = h.klasse === 'neuling' ? '' : wb.aktivBis ? '<p><b>' + esc(MONSTER[WELTBOSS.monster].name) + '</b> ist wach: ' + esc(GEBIETE[WELTBOSS.karte].name) + '!</p>' : wb.angekuendigt ? '<p>Der Boden bebt am ' + esc(GEBIETE[WELTBOSS.karte].name) + '. Bald erwacht ein Riese.</p>' : '<p class="fr-klein">Weltboss: Es ist ruhig' + (rest > 30 ? '.' : ' – aber nicht mehr lange.') + '</p>';
  return '<div class="fr-spalten"><div class="fr-links">' + liste + '<p class="fr-klein">Erledigte Aufgaben: ' + fertig + '</p></div><div class="fr-rechts"><h3>Entdecker</h3>' + entd + '<h3>Weltboss</h3>' + weltboss + '</div></div>';
}

// ---------- Seltener Händler ----------
export function wandershopHtml(h, o) {
  if (!o.waren || !o.waren.length) return '<p class="fr-hinweis">„Komm wieder, wenn du deine Klasse hast. Dann habe ich etwas für dich.“</p>';
  return '<p>„Seltene Ware aus fernen Ländern! Nur heute.“</p><div class="fr-waren">' + o.waren.map((w, i) => '<div class="fr-ware">' + ikon(gegBild(w.g), rp(48)) + '<div><h3 style="color:' + gegFarbe(w.g) + '">' + esc(gegName(w.g)) + '</h3><p class="fr-klein">' + esc(gegZeilen(w.g, h).slice(0, 3).join(' · ')) + '</p></div><button class="fr-gross" data-a="wkauf" data-i="' + i + '"' + (w.verkauft || h.gold < w.preis ? ' disabled' : '') + '>' + (w.verkauft ? 'Verkauft' : w.preis + ' Gold') + '</button></div>').join('') + '</div>';
}

// ---------- Menü „Mehr“ ----------
export function mehrHtml() {
  return '<div class="fr-mehr"><button class="fr-gross zweit" data-a="oeffne" data-p="buch">Buch der Abenteuer</button><button class="fr-gross zweit" data-a="oeffne" data-p="lernbuch">Lernbuch</button><button class="fr-gross zweit" data-a="oeffne" data-p="aufgaben">Aufgaben</button><button class="fr-gross zweit" data-a="ton">Ton an/aus</button><button class="fr-gross zweit" data-a="dank">Mitwirkende</button></div>';
}

// Klicks in diesen Fenstern. Rückgabe: 'neu' (neu zeichnen), 'zu' (schließen) oder null (nicht zuständig)
export function fensterAktion(a, d, meldung, offen) {
  if (a === 'fwahl') { F.wahl = d.id; return 'neu'; }
  if (a === 'flernen') { if (!fertLernen(d.id)) meldung({ text: kannLernen(S.held, d.id).grund, farbe: '#ff9a9a' }); return 'neu'; }
  if (a === 'fleiste') { inLeiste(d.id, +d.p); return 'neu'; }
  if (a === 'kwahl') { F.karteWahl = d.id; return 'neu'; }
  if (a === 'reisen') { return reisen(d.id) ? 'zu' : 'neu'; }
  if (a === 'wkauf') { const r = haendlerKaufen(offen.daten, +d.i); meldung({ text: r.ok ? 'Gekauft!' : r.grund, farbe: r.ok ? '#7fffa0' : '#ff9a9a' }); return 'neu'; }
  return null;
}
export { umverteilKosten, LEISTE_PLAETZE };
