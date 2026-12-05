// Funkenreich: Bedienfelder als HTML über der Leinwand. Anzeige oben (Leben, EP, Kompass, Gold, Karte), Knöpfe,
// Meldungen, Fenster (Tasche mit Wertefenster, Schmied, Laden, Buch, Gespräche) und Startbildschirm.
import { S, pruefungStarten, pruefungFertig, klasseWerden, aufwerten, karteEinsetzen, anlegen, verkaufen, kaufen, iss, schmiedGeschenk, trinke, punktVerteilen, lernStand, anfPruefen, lernen, questGeber, questAnnehmen, questFertig, questAbgeben, meisterstueck, meisterAufstieg } from './spiel.js';
import { ATTRIBUTE, KLASSEN_ATT, THEMEN, FAECHER, MODUL_ANZAHL, KLASSEN_ANF, STUFE2, MEISTERSTUECKE, QUESTS, LERN_LOHN } from './daten.js';
import { karteName, karteText } from './werte.js';
import { DANK, zeichneFigur } from './lpc.js';
import { heldFigur, aussehenVon } from './zeichnen.js';
import { LEKTIONEN } from './lektionen.js';
import { KLASSEN, FAEHIGKEITEN, SELTENHEIT, ESSEN, TRANK, KARTEN, MONSTER, GEBIETE, PRUEFUNGEN, PRUEFUNG_LEVEL, HELD, HAARE, AUFWERT_CHANCE, aufwertSteine, aufwertGold, epBis, MAX_PLUS } from './daten.js';
import { ikon, kachel, atlasBild, K } from './atlas.js';

import { zustand, staerke, ZUSTAENDE, wirkungText } from './kompass.js';
import { gegName, gegBild, gegFarbe, gegPreis, gegZeilen, waffenSchaden, ruestungWerte, passt } from './werte.js';

const $ = (s, r) => (r || document).querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const zahl = (x, n) => (n ? x.toFixed(n).replace('.', ',') : String(Math.round(x)));
const pz = (x) => (x >= 0 ? '+' : '−') + Math.round(Math.abs(x) * 100) + ' %';
const rp = (px) => Math.round(px / 16 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createUI({ wurzel, knopf, ton, speichern }) {
  const hud = el('div', 'fr-hud');
  hud.innerHTML = `
    <div class="fr-oben-links">
      <div class="fr-kopf">
        <div class="fr-portrait"><canvas width="64" height="64"></canvas><span class="fr-lvl">1</span></div>
        <div class="fr-balken">
          <div class="fr-leben"><div class="fr-nach"></div><div class="fr-fuell"></div><div class="fr-schild"></div><span></span></div>
          <div class="fr-ep"><div class="fr-fuell"></div><span></span></div>
          <div class="fr-zustand"></div>
        </div>
        <canvas class="fr-kompass" width="128" height="128"></canvas>
      </div>
      <div class="fr-quest"></div>
    </div>
    <div class="fr-oben-mitte"><div class="fr-gebiet"></div><div class="fr-boss"><div class="fr-boss-name"></div><div class="fr-boss-leiste"><div class="fr-fuell"></div></div></div></div>
    <div class="fr-oben-rechts">
      <div class="fr-schatz"><span class="fr-gold"></span><span class="fr-steine"></span></div>
      <canvas class="fr-minikarte" width="300" height="220"></canvas>
      <div class="fr-menue"><button data-m="tasche">${ikon('iLeder', rp(30))}<b>Tasche</b></button><button data-m="buch">${ikon('karteBild', rp(30))}<b>Buch</b></button><button data-m="lernbuch">${ikon('ladenBuch', rp(30))}<b>Lernen</b></button><button data-m="ton">${ikon('fSchrei', rp(30))}<b>Ton</b></button></div>
    </div>
    <div class="fr-meldungen"></div>
    <div class="fr-banner"><div class="fr-banner-titel"></div><div class="fr-banner-unter"></div></div>
    <button class="fr-benutzen"></button>
    <div class="fr-knoepfe">
      <button class="fr-k fr-angriff" data-k="angriff"><span class="fr-ik"></span></button>
      <button class="fr-k fr-f1" data-k="f1"><span class="fr-ik"></span><div class="fr-cd"></div><em></em></button>
      <button class="fr-k fr-f2" data-k="f2"><span class="fr-ik"></span><div class="fr-cd"></div><em></em></button>
      <button class="fr-k fr-ausw" data-k="ausweichen">${ikon('fSprung', rp(40))}<div class="fr-cd"></div></button>
      <button class="fr-k fr-trank" data-k="trank">${ikon('trankRot', rp(40))}<div class="fr-cd"></div><i></i></button>
    </div>`;
  wurzel.appendChild(hud);
  const panel = el('div', 'fr-panel-huelle'); wurzel.appendChild(panel);
  hud.querySelectorAll('[data-k]').forEach((b) => knopf(b, b.dataset.k));
  const benutzenKnopf = $('.fr-benutzen', hud);
  benutzenKnopf.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); S.eingabe.benutzen = 1; });
  hud.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const m = b.dataset.m; if (m === 'tasche') oeffne('tasche'); else if (m === 'buch') oeffne('buch'); else if (m === 'lernbuch') oeffne('lernbuch'); else { const an = ton.umschalten(); b.classList.toggle('aus', !an); } }));

  // ---------- Anzeige ----------
  const A = {}, alt = {};
  const setz = (k, v, fn) => { if (alt[k] !== v) { alt[k] = v; fn(v); } };
  const lebenF = $('.fr-leben .fr-fuell', hud), lebenN = $('.fr-leben .fr-nach', hud), lebenT = $('.fr-leben span', hud), schildF = $('.fr-leben .fr-schild', hud);
  const epF = $('.fr-ep .fr-fuell', hud), epT = $('.fr-ep span', hud), lvl = $('.fr-lvl', hud), zst = $('.fr-zustand', hud);
  const goldT = $('.fr-gold', hud), steineT = $('.fr-steine', hud), questT = $('.fr-quest', hud);
  const kompassC = $('.fr-kompass', hud), kx = kompassC.getContext('2d');
  const portC = $('.fr-portrait canvas', hud), px = portC.getContext('2d');
  const miniC = $('.fr-minikarte', hud), mx = miniC.getContext('2d');
  const bossE = $('.fr-boss', hud), bossF = $('.fr-boss .fr-fuell', hud), bossN = $('.fr-boss-name', hud);
  const knoepfe = { angriff: $('.fr-angriff', hud), f1: $('.fr-f1', hud), f2: $('.fr-f2', hud), ausw: $('.fr-ausw', hud), trank: $('.fr-trank', hud) };
  let nachLeben = 1, spur = [];

  function aktualisiere(dt) {
    const h = S.held; if (!h) return;
    const w = S.werte, max = w.leben, anteil = Math.max(0, h.leben / max);
    nachLeben = nachLeben > anteil ? Math.max(anteil, nachLeben - dt * 0.5) : anteil;
    setz('leben', Math.round(anteil * 1000), () => { lebenF.style.width = anteil * 100 + '%'; lebenF.classList.toggle('wenig', anteil < 0.3); });
    setz('nach', Math.round(nachLeben * 500), () => { lebenN.style.width = nachLeben * 100 + '%'; });
    setz('schild', h.schild, (v) => { schildF.style.width = Math.min(100, v / max * 100) + '%'; });
    setz('lebenT', Math.ceil(h.leben) + '/' + max, (v) => { lebenT.textContent = v.replace('/', ' / '); });
    const epA = h.ep / epBis(h.level);
    setz('ep', Math.round(epA * 400), () => { epF.style.width = epA * 100 + '%'; });
    setz('epT', h.ep + '/' + epBis(h.level), () => { epT.textContent = 'EP ' + h.ep + ' / ' + epBis(h.level); });
    setz('lvl', h.level, (v) => { lvl.textContent = v; });
    setz('gold', h.gold, (v) => { goldT.innerHTML = ikon('gold2', rp(26)) + v; });
    setz('steine', h.steine, (v) => { steineT.innerHTML = ikon('funkenstein', rp(26)) + v; });
    // Kompass
    const k = S.kompass, z = zustand(k), wt = (S.kompass.muede > 480 ? 'müde · ' : '') + wirkungText(w.kw);
    setz('zst', z + '|' + wt, () => { zst.innerHTML = '<b style="color:' + ZUSTAENDE[z].farbe + '">' + ZUSTAENDE[z].name + '</b> · ' + esc(wt); });
    const ks = Math.round(k.e * 60) + ',' + Math.round(k.s * 60) + z;
    if (ks !== alt.ks) { alt.ks = ks; zeichneKompass(k, z); }
    // Porträt
    const pk = heldFigur(h);
    if (alt.port !== pk) { alt.port = pk; px.imageSmoothingEnabled = false; px.clearRect(0, 0, 64, 64); zeichneFigur(px, pk, 'idle', 2, 0, 32, 112, 1.75); }
    // Prüfung
    const p = h.pruefung;
    const qt = p ? (() => { const P = PRUEFUNGEN[p.klasse]; return pruefungFertig() ? 'Prüfung geschafft! Zurück zu ' + P.meister + '.' : 'Prüfung ' + P.platz + ': ' + p.n + '/' + P.n + ' ' + P.zielText + (p.elite ? ' · ' + P.elite.name + ' ✓' : ' · ' + P.elite.name + ' fehlt'); })()
      : h.klasse === 'neuling' && h.level >= PRUEFUNG_LEVEL ? 'Neu: Prüfung bei einer Meisterin oder einem Meister in der Akademie' : h.klasse === 'neuling' ? 'Ziel: Level ' + PRUEFUNG_LEVEL + ' erreichen (Nebelwiese), dann Prüfung' : '';
    const qs = Object.keys(h.quests).map((id) => { const Q = QUESTS[id], q = h.quests[id]; return questFertig(id) ? Q.name + ': fertig, zurück zur Akademie' : Q.name + ': ' + (Q.art === 'finde' ? 'suche ' + Q.ding : q.n + '/' + Q.n); });
    const alle = [qt].concat(qs).filter(Boolean).join('\n') + (h.punkte ? '\n+' + h.punkte + ' Punkte zu verteilen (Tasche)' : '');
    setz('quest', alle, (v) => { questT.textContent = v; questT.style.display = v ? 'block' : 'none'; });
    // Knöpfe
    const kl = KLASSEN[w.klasse];
    const wbild = h.leihKlasse ? 'i' + { krieger: 'Schwert1', jaeger: 'Bogen1', magier: 'Stab1' }[h.leihKlasse] : h.waffe ? gegBild(h.waffe) : 'iNeuling';
    setz('wbild', wbild, (v) => { $('.fr-ik', knoepfe.angriff).innerHTML = ikon(v, rp(64)); });
    const fl = KLASSEN[h.klasse].faehigkeiten;
    for (let i = 0; i < 2; i++) {
      const b = knoepfe['f' + (i + 1)], id = fl[i];
      setz('fb' + i, id || '-', () => { b.style.display = id ? '' : 'none'; if (id) $('.fr-ik', b).innerHTML = ikon(FAEHIGKEITEN[id].bild, rp(44)); });
      if (!id) continue;
      const f = FAEHIGKEITEN[id], gesperrt = h.level < f.ab;
      setz('fl' + i, gesperrt, (v) => { b.classList.toggle('gesperrt', v); $('em', b).textContent = v ? 'L' + f.ab : ''; });
      setz('fc' + i, Math.ceil(h.skillCd[i] * 10), () => { $('.fr-cd', b).style.height = (h.skillCd[i] / f.lade * 100) + '%'; });
    }
    setz('ac', Math.ceil(Math.max(0, h.ausweichCd) * 20), () => { $('.fr-cd', knoepfe.ausw).style.height = Math.max(0, h.ausweichCd / HELD.ausweichen.lade * 100) + '%'; });
    setz('tc', Math.ceil(Math.max(0, h.trankCd) * 10), () => { $('.fr-cd', knoepfe.trank).style.height = Math.max(0, h.trankCd / TRANK.lade * 100) + '%'; });
    setz('tn', h.traenke, (v) => { $('i', knoepfe.trank).textContent = v; knoepfe.trank.classList.toggle('leer', !v); });
    // Boss
    if (S.boss && !S.boss.tot) { bossE.style.display = 'block'; setz('boss', Math.round(S.boss.leben / S.boss.max * 300), () => { bossF.style.width = Math.max(0, S.boss.leben / S.boss.max * 100) + '%'; }); setz('bossN', S.boss.name, (v) => { bossN.textContent = v + ' · Level ' + S.boss.l; }); }
    else if (bossE.style.display !== 'none') bossE.style.display = 'none';
    minikarteZeichnen();
    meldungenSchritt(dt);
  }
  function zeichneKompass(k, z) {
    const W = 128, c = W / 2, r = W / 2 - 6;
    kx.clearRect(0, 0, W, W);
    const q = [['wut', -Math.PI, -Math.PI / 2], ['schwung', -Math.PI / 2, 0], ['fokus', 0, Math.PI / 2], ['tief', Math.PI / 2, Math.PI]];
    // x = Stimmung (rechts gut), y = Energie (oben aufgeladen)
    for (const [n, a0, a1] of q) { kx.fillStyle = ZUSTAENDE[n].farbe; kx.globalAlpha = n === z ? 0.55 : 0.22; kx.beginPath(); kx.moveTo(c, c); kx.arc(c, c, r, a0, a1); kx.closePath(); kx.fill(); }
    kx.globalAlpha = 1; kx.strokeStyle = 'rgba(255,255,255,0.75)'; kx.lineWidth = 3; kx.beginPath(); kx.arc(c, c, r, 0, 6.283); kx.stroke();
    kx.strokeStyle = 'rgba(255,255,255,0.3)'; kx.lineWidth = 2; kx.beginPath(); kx.moveTo(c - r, c); kx.lineTo(c + r, c); kx.moveTo(c, c - r); kx.lineTo(c, c + r); kx.stroke();
    kx.beginPath(); kx.arc(c, c, r * 0.17, 0, 6.283); kx.stroke();
    let dx = k.s, dy = -k.e; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; }
    spur.push([dx, dy]); if (spur.length > 8) spur.shift();
    spur.forEach(([a, b], i) => { kx.fillStyle = 'rgba(255,255,255,' + (i / spur.length * 0.4) + ')'; kx.beginPath(); kx.arc(c + a * r * 0.92, c + b * r * 0.92, 5, 0, 6.283); kx.fill(); });
    kx.fillStyle = '#fff'; kx.strokeStyle = '#1a1530'; kx.lineWidth = 4; kx.beginPath(); kx.arc(c + dx * r * 0.92, c + dy * r * 0.92, 10, 0, 6.283); kx.stroke(); kx.fill();
    if (k.ausraster > 0) { kx.strokeStyle = '#ff2a2a'; kx.lineWidth = 6; kx.beginPath(); kx.arc(c, c, r, 0, 6.283); kx.stroke(); }
  }

  // ---------- Minikarte ----------
  let miniBasis = null, miniKarte = null, miniUhr = 0;
  const FARBE = ['#07060c', '#3f6b35', '#5a5560', '#1f3d22', '#2f5f8f', '#a08a5a', '#c0501a', '#7a5230'];
  function minikarteBauen(k) {
    miniKarte = k; miniBasis = document.createElement('canvas'); miniBasis.width = k.b; miniBasis.height = k.h;
    const x = miniBasis.getContext('2d'), d = x.createImageData(k.b, k.h);
    const farben = FARBE.map((f) => [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)]);
    if (k.id === 'wald') farben[1] = [44, 70, 40];
    if (GEBIETE[k.id].art === 'dungeon') farben[1] = [110, 100, 95];
    for (let i = 0; i < k.b * k.h; i++) { const f = farben[k.typ[i]] || farben[0]; d.data[i * 4] = f[0]; d.data[i * 4 + 1] = f[1]; d.data[i * 4 + 2] = f[2]; d.data[i * 4 + 3] = 255; }
    x.putImageData(d, 0, 0);
  }
  function minikarteZeichnen() {
    const k = S.karte, h = S.held; if (!k) return;
    if (k !== miniKarte) minikarteBauen(k);
    miniUhr++; if (miniUhr % 6) return;
    const dungeon = GEBIETE[k.id].art === 'dungeon';
    // gesehen markieren
    const r = 7, hx = Math.floor(h.x), hy = Math.floor(h.y);
    for (let y = hy - r; y <= hy + r; y++) for (let x = hx - r; x <= hx + r; x++) if (x >= 0 && y >= 0 && x < k.b && y < k.h) k.gesehen[y * k.b + x] = 1;
    const W = miniC.width, H = miniC.height, s = dungeon ? 5 : 4;
    mx.fillStyle = '#0b0a14'; mx.fillRect(0, 0, W, H);
    mx.imageSmoothingEnabled = false;
    const ox = W / 2 - h.x * s, oy = H / 2 - h.y * s;
    mx.drawImage(miniBasis, ox, oy, k.b * s, k.h * s);
    if (dungeon) { mx.fillStyle = '#0b0a14'; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.b; x++) if (!k.gesehen[y * k.b + x]) { const X = ox + x * s, Y = oy + y * s; if (X > -s && Y > -s && X < W && Y < H) mx.fillRect(X, Y, s, s); } }
    for (const o of k.objekte) {
      if (o.art === 'tor' || o.art === 'treppe') { if (dungeon && !k.gesehen[Math.floor(o.y) * k.b + Math.floor(o.x)]) continue; mx.fillStyle = '#ffd23f'; mx.fillRect(ox + o.x * s - 4, oy + o.y * s - 4, 8, 8); }
      else if (o.art === 'feuer') { mx.fillStyle = '#ff8a3a'; mx.fillRect(ox + o.x * s - 3, oy + o.y * s - 3, 6, 6); }
      else if (o.art === 'npc') { mx.fillStyle = '#7fd3ff'; mx.fillRect(ox + o.x * s - 3, oy + o.y * s - 3, 6, 6); }
    }
    for (const m of S.monster) { if (m.tot || m.puppe) continue; if (dungeon && !k.gesehen[Math.floor(m.y) * k.b + Math.floor(m.x)]) continue; mx.fillStyle = m.boss ? '#ff3020' : m.elite ? '#ffb627' : '#ff6a6a'; const g = m.boss ? 8 : 4; mx.fillRect(ox + m.x * s - g / 2, oy + m.y * s - g / 2, g, g); }
    mx.fillStyle = '#fff'; mx.strokeStyle = '#000'; mx.lineWidth = 2; mx.beginPath(); mx.arc(W / 2, H / 2, 5, 0, 6.283); mx.fill(); mx.stroke();
  }

  // ---------- Meldungen, Banner ----------
  const meldBox = $('.fr-meldungen', hud), bannerE = $('.fr-banner', hud), gebietE = $('.fr-gebiet', hud);
  const meldungen = [];
  function meldung({ text, farbe, gross, ikon: g }) {
    const e = el('div', 'fr-meldung' + (gross ? ' gross' : ''), (g ? ikon(gegBild(g), rp(28)) : '') + '<span>' + esc(text) + '</span>');
    e.style.color = farbe || '#fff';
    meldBox.appendChild(e); meldungen.push({ e, t: 0 });
    while (meldungen.length > 5) meldungen.shift().e.remove();
  }
  function meldungenSchritt(dt) { for (let i = meldungen.length - 1; i >= 0; i--) { const m = meldungen[i]; m.t += dt; if (m.t > 3.2) { m.e.style.opacity = Math.max(0, 1 - (m.t - 3.2) / 0.6); } if (m.t > 3.8) { m.e.remove(); meldungen.splice(i, 1); } } }
  let bannerUhr = 0;
  function banner({ titel, unter, farbe }) {
    $('.fr-banner-titel', bannerE).textContent = titel; $('.fr-banner-titel', bannerE).style.color = farbe || '#ffe27a';
    $('.fr-banner-unter', bannerE).textContent = unter || '';
    bannerE.classList.remove('an'); void bannerE.offsetWidth; bannerE.classList.add('an');
    clearTimeout(bannerUhr); bannerUhr = setTimeout(() => bannerE.classList.remove('an'), 2800);
  }
  let gebietUhr = 0;
  function gebiet({ name, stufe }) {
    gebietE.innerHTML = '<b>' + esc(name) + '</b>' + (Array.isArray(stufe) ? '<span>Level ' + stufe[0] + '–' + stufe[1] + '</span>' : '<span>Sicherer Ort</span>');
    gebietE.classList.remove('an'); void gebietE.offsetWidth; gebietE.classList.add('an');
    clearTimeout(gebietUhr); gebietUhr = setTimeout(() => gebietE.classList.remove('an'), 3000);
  }

  // ---------- Fenster ----------
  let offen = null, auswahl = null, reiter = null, haendlerModus = false, lektion = null;
  function oeffne(art, daten) {
    offen = art; S.panel = true; S.eingabe.angriff = false; S.eingabe.mx = 0; S.eingabe.my = 0;
    panel.classList.add('an'); zeichnePanel(daten);
  }
  function schliesse() { offen = null; auswahl = null; S.panel = false; panel.classList.remove('an'); panel.innerHTML = ''; speichern(); }
  panel.addEventListener('pointerdown', (e) => { if (e.target === panel) schliesse(); });
  function rahmen(titel, inhalt, breit) {
    return '<div class="fr-panel' + (breit ? ' breit' : '') + '"><header><h2>' + titel + '</h2><button class="fr-zu" data-a="zu">✕</button></header><div class="fr-inhalt">' + inhalt + '</div></div>';
  }
  function zeichnePanel(daten) {
    const h = S.held; if (!offen) return;
    let html = '';
    if (offen === 'tasche') html = rahmen('Tasche und Werte', taschenHtml(h), true);
    else if (offen === 'haendler') html = rahmen('Laden von Händlerin Mira', haendlerHtml(h), true);
    else if (offen === 'schmied') html = rahmen('Schmiede von Bruno', schmiedHtml(h), true);
    else if (offen === 'buch') html = rahmen('Buch der Abenteuer', buchHtml(h), true);
    else if (offen === 'dialog') html = dialogHtml(daten);
    else if (offen === 'lernbuch') html = rahmen('Lernbuch', lernbuchHtml(h), true);
    else if (offen === 'lektion') html = rahmen(esc(LEKTIONEN[lektion.id].titel), lektionHtml());
    else if (offen === 'dank') html = rahmen('Mitwirkende', '<pre class="fr-dank">' + esc(DANK.replace(/`/g, '')) + '</pre>', true);
    panel.innerHTML = html;
    panel.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); aktion(b.dataset.a, b.dataset); }));
    if (offen === 'tasche') { const c = $('.fr-figur-gross', panel); if (c) { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; zeichneFigur(x, heldFigur(h), 'walk', 2, 0, 64, 126, 2); } }
  }
  function aktion(a, d) {
    const h = S.held;
    ton.play('klick');
    if (a === 'zu') return schliesse();
    if (a === 'wahl') { const g = finde(+d.id); auswahl = g; return zeichnePanel(); }
    if (a === 'anlegen') { if (auswahl && anlegen(auswahl)) { auswahl = null; } return zeichnePanel(); }
    if (a === 'iss') { iss(d.id); return zeichnePanel(); }
    if (a === 'trink') { trinke(); return zeichnePanel(); }
    if (a === 'reiter') { reiter = d.r; auswahl = null; return zeichnePanel(); }
    if (a === 'kaufe') { if (!kaufen(d.id)) meldung({ text: 'Dafür reicht dein Gold nicht.', farbe: '#ff9a9a' }); return zeichnePanel(); }
    if (a === 'verkaufe') { const g = finde(+d.id); if (g) { verkaufen(g, gegPreis(g)); meldung({ text: 'Verkauft: ' + gegName(g) + ' für ' + gegPreis(g) + ' Gold', farbe: '#ffd84a' }); } auswahl = null; return zeichnePanel(); }
    if (a === 'verkaufeGrau') { let n = 0, s = 0; for (const g of h.inventar.slice()) if (g.sel === 0 && g.plus === 0) { s += gegPreis(g); verkaufen(g, gegPreis(g)); n++; } if (n) meldung({ text: n + ' Dinge verkauft für ' + s + ' Gold', farbe: '#ffd84a' }); return zeichnePanel(); }
    if (a === 'aufwerten') {
      const g = auswahl || h.waffe; const r = aufwerten(g);
      if (!r.ok) meldung({ text: r.grund, farbe: '#ff9a9a' });
      else { schmiedErgebnis = r.gelungen ? 'ja' : 'nein'; meldung({ text: r.gelungen ? 'Gelungen! ' + gegName(g) : 'Leider misslungen. Steine und Gold sind weg.', farbe: r.gelungen ? '#7fffa0' : '#ff9a9a', gross: true }); }
      zeichnePanel(); setTimeout(() => { schmiedErgebnis = null; }, 50); return;
    }
    if (a === 'karte') { const g = auswahl || h.waffe; if (!karteEinsetzen(g, d.id)) meldung({ text: 'Kein freier Kartenplatz in dieser Waffe.', farbe: '#ff9a9a' }); return zeichnePanel(); }
    if (a === 'oeffne') { return oeffne(d.p); }
    if (a === 'pruefung') { pruefungStarten(d.k); return schliesse(); }
    if (a === 'abschluss') { schliesse(); klasseWerden(d.k); return; }
    if (a === 'punkt') { punktVerteilen(d.id); return zeichnePanel(); }
    if (a === 'lektion') { lektion = { id: d.id, i: 0, richtig: 0, antwort: null }; return oeffne('lektion'); }
    if (a === 'antwort') { const L = LEKTIONEN[lektion.id], F = L.fragen[lektion.i]; lektion.antwort = +d.n; if (+d.n === F.r) { lektion.richtig++; ton.play('richtig'); } else ton.play('falsch'); return zeichnePanel(); }
    if (a === 'weiter') { const L = LEKTIONEN[lektion.id]; lektion.i++; lektion.antwort = null; if (lektion.i >= L.fragen.length && lektion.richtig === L.fragen.length) lernen(lektion.id); return zeichnePanel(); }
    if (a === 'nochmal') { lektion = { id: lektion.id, i: 0, richtig: 0, antwort: null }; return zeichnePanel(); }
    if (a === 'quest') { questAnnehmen(d.id); return schliesse(); }
    if (a === 'abgeben') { schliesse(); questAbgeben(d.id); return; }
    if (a === 'aufstieg') { schliesse(); meisterAufstieg(); return; }
    if (a === 'meister') { const r = meisterstueck(d.id); meldung({ text: r.ok ? 'Geschmiedet: ' + gegName(r.g) : r.grund, farbe: r.ok ? '#7fffa0' : '#ff9a9a', gross: r.ok }); return zeichnePanel(); }
    if (a === 'dank') return oeffne('dank');
    if (a === 'geschenk') { schmiedGeschenk(); meldung({ text: '+2 Funkensteine', farbe: '#8ef0ff', gross: true }); return oeffne('schmied'); }
  }
  const finde = (id) => { const h = S.held; return h.inventar.find((g) => g.id === id) || (h.waffe && h.waffe.id === id ? h.waffe : null) || (h.ruestung && h.ruestung.id === id ? h.ruestung : null); };

  function gegKachel(g, extra) {
    const neu = g.neu ? '<i class="fr-neu">neu</i>' : '';
    return '<button class="fr-slot sel' + g.sel + (auswahl === g ? ' gewaehlt' : '') + (S.held && !passt(S.held, g) ? ' fremd' : '') + '" data-a="wahl" data-id="' + g.id + '">' + ikon(gegBild(g), rp(44)) + (g.plus ? '<b>+' + g.plus + '</b>' : '') + neu + (extra || '') + '</button>';
  }
  function werteHtml(h) {
    const w = S.werte, z = zustand(S.kompass), kn = ZUSTAENDE[z].name;
    const ks = Math.abs(w.kompassSchaden) >= 0.01 ? ' <small style="color:' + ZUSTAENDE[z].farbe + '">(' + pz(w.kompassSchaden) + ' ' + kn + ')</small>' : '';
    const zeilen = [
      ['Schaden', w.min + '–' + w.max + ks],
      ['Angriffe pro Sekunde', zahl(w.angriffe, 2)],
      ['Schaden pro Sekunde', '≈ ' + zahl(w.dps)],
      ['Kritische Treffer', zahl(w.krit * 100) + ' % · Schaden ×' + zahl(w.kritMal, 2)],
      ['Leben', Math.ceil(h.leben) + ' / ' + w.leben],
      ['Rüstung', w.ruestung + ' <small>(' + zahl(w.schutz * 100) + ' % weniger Schaden)</small>'],
      ['Abwehr durch Kompass', pz(w.abwehr)],
      ['Lauftempo', zahl(w.tempo, 1)],
      ['Innerer Kompass', '<b style="color:' + ZUSTAENDE[z].farbe + '">' + kn + '</b> · ' + esc(wirkungText(w.kw))],
    ];
    if (w.zuege.size) zeilen.push(['Wesenszüge', Array.from(w.zuege).map((n) => esc(n)).join(', ')]);
    return '<table class="fr-werte">' + zeilen.map(([a, b]) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>').join('') + '</table>';
  }
  function detailHtml(g, h, knoepfe) {
    if (!g) return '<div class="fr-detail leer">Tippe auf einen Gegenstand.</div>';
    let vergleich = '';
    const an = g.typ === 'waffe' ? h.waffe : h.ruestung;
    if (an && an !== g && passt(h, g)) {
      if (g.typ === 'waffe') { const [a, b] = waffenSchaden(g), [c, d] = waffenSchaden(an); const diff = (a + b) - (c + d); vergleich = '<div class="' + (diff >= 0 ? 'besser' : 'schlechter') + '">' + (diff >= 0 ? '▲' : '▼') + ' Waffenschaden ' + c + '–' + d + ' → ' + a + '–' + b + '</div>'; }
      else { const r = ruestungWerte(g), q = ruestungWerte(an); const diff = r.r - q.r; vergleich = '<div class="' + (diff >= 0 ? 'besser' : 'schlechter') + '">' + (diff >= 0 ? '▲' : '▼') + ' Rüstung ' + q.r + ' → ' + r.r + ' · Leben ' + q.leben + ' → ' + r.leben + '</div>'; }
    }
    g.neu = false;
    return '<div class="fr-detail"><div class="fr-detail-kopf">' + ikon(gegBild(g), rp(56)) + '<div><h3 style="color:' + gegFarbe(g) + '">' + esc(gegName(g)) + '</h3><small>' + (g.typ === 'waffe' ? 'Waffe' : 'Rüstung') + ' · ' + KLASSEN[g.klasse].name + '</small></div></div>' +
      gegZeilen(g, h).map((z) => '<p>' + esc(z) + '</p>').join('') + vergleich + '<div class="fr-reihe">' + (knoepfe || '') + '</div></div>';
  }
  function taschenHtml(h) {
    const w = S.werte, kl = KLASSEN[h.klasse];
    const slots = h.inventar.map((g) => gegKachel(g)).join('') + '<span class="fr-slot leer"></span>'.repeat(Math.max(0, HELD.inventarPlaetze - h.inventar.length));
    const essen = Object.keys(ESSEN).map((id) => '<button class="fr-ess" data-a="iss" data-id="' + id + '"' + (h.essen[id] ? '' : ' disabled') + '>' + ikon(ESSEN[id].bild, rp(32)) + '<b>' + (h.essen[id] || 0) + '</b><small>' + ESSEN[id].name + '</small></button>').join('');
    const anKn = auswahl && h.inventar.indexOf(auswahl) >= 0 && passt(h, auswahl) ? '<button class="fr-gross" data-a="anlegen">Anlegen</button>' : '';
    return '<div class="fr-spalten"><div class="fr-links">' +
      '<div class="fr-wer"><canvas class="fr-figur-gross" width="128" height="128"></canvas><div><h3>' + esc(h.koerper === 'w' ? kl.nameF : kl.name) + '</h3><p>Level ' + h.level + '</p><p class="fr-klein">' + esc(kl.kompass) + '</p></div></div>' +
      '<div class="fr-angelegt">' + (h.waffe ? gegKachel(h.waffe, '<em>Waffe</em>') : '') + (h.ruestung ? gegKachel(h.ruestung, '<em>Rüstung</em>') : '') + '</div>' +
      attHtml(h) + werteHtml(h) + '</div>' +
      '<div class="fr-rechts"><div class="fr-raster">' + slots + '</div>' +
      '<div class="fr-verbrauch"><button class="fr-ess" data-a="trink">' + ikon('trankRot', rp(32)) + '<b>' + h.traenke + '</b><small>Heiltrank</small></button>' + essen + '</div>' +
      '<p class="fr-klein">' + ikon('funkenstein', rp(22)) + ' Funkensteine: ' + h.steine + ' · ' + ikon('karteBild', rp(22)) + ' Karten: ' + Object.values(h.kartenBesitz).reduce((a, b) => a + b, 0) + '</p>' +
      detailHtml(auswahl, h, anKn) + '</div></div>';
  }
  function attHtml(h) {
    const w = S.werte, emp = KLASSEN_ATT[h.klasse].empfohlen;
    return '<div class="fr-att"><p><b>Eigenschaften</b>' + (h.punkte ? ' · <span class="besser">' + h.punkte + ' freie Punkte</span>' : '') + '</p>' + Object.keys(ATTRIBUTE).map((a) => {
      const A = ATTRIBUTE[a], bonus = w.attBonus[a];
      return '<div class="fr-attzeile' + (emp.indexOf(a) >= 0 ? ' empf' : '') + '"><b>' + A.name + '</b><span>' + w.att[a] + (bonus ? ' <small>(+' + bonus + ')</small>' : '') + '</span><small>' + A.text + (emp.indexOf(a) >= 0 ? ' · empfohlen' : '') + '</small>' + (h.punkte ? '<button data-a="punkt" data-id="' + a + '">+</button>' : '') + '</div>';
    }).join('') + '<p class="fr-klein">Trefferchance ' + zahl(w.treffer * 100) + ' % · Ausweichen ' + zahl(w.ausweichen * 100) + ' % · Taschenplätze ' + w.plaetze + ' · Beute ×' + zahl(w.beute, 2) + '</p></div>';
  }
  function anfText(anf) { const r = anfPruefen(anf); return r.ok ? '<span class="besser">erfüllt</span>' : '<span class="schlechter">🔒 fehlt: ' + esc(r.fehlt.join(', ')) + '</span>'; }
  function schaltetFrei(id) {
    const t = [];
    if (KLASSEN_ANF.themen.indexOf(id) >= 0) t.push('erste Klasse');
    for (const k in STUFE2) if (STUFE2[k].anf.themen.indexOf(id) >= 0) t.push(STUFE2[k].name);
    for (const m of MEISTERSTUECKE) if ((m.anf.themen || []).indexOf(id) >= 0) t.push(m.name);
    for (const g in GEBIETE) if (GEBIETE[g].anf && (GEBIETE[g].anf.themen || []).indexOf(id) >= 0) t.push(GEBIETE[g].name);
    for (const k in THEMEN) if (THEMEN[k].vor.indexOf(id) >= 0) t.push('Thema ' + THEMEN[k].name);
    return t;
  }
  function lernbuchHtml(h) {
    const knoten = (id, name, vor) => { const st = lernStand(id), frei = schaltetFrei(id); return '<button class="fr-lk ' + st + '"' + (st === 'zu' ? ' disabled' : '') + ' data-a="lektion" data-id="' + id + '"><b>' + (st === 'fertig' ? '✓ ' : st === 'zu' ? '🔒 ' : '') + esc(name) + '</b>' + (vor ? '<small>← braucht ' + esc(vor) + '</small>' : '') + (frei.length ? '<small>→ öffnet: ' + esc(frei.slice(0, 3).join(', ')) + '</small>' : '') + '</button>'; };
    // Themen nach Tiefe in Spalten (Pfeile = Voraussetzungen)
    const tiefe = {}; const T = (id) => tiefe[id] != null ? tiefe[id] : (tiefe[id] = THEMEN[id].vor.length ? 1 + Math.max.apply(null, THEMEN[id].vor.map(T)) : 0);
    Object.keys(THEMEN).forEach(T);
    const spalten = [0, 1, 2, 3].map((d) => '<div class="fr-lspalte">' + Object.keys(THEMEN).filter((id) => tiefe[id] === d).map((id) => knoten(id, THEMEN[id].name, THEMEN[id].vor.map((v) => THEMEN[v].name).join(' + '))).join('<i class="fr-pfeil">↓</i>') + '</div>').join('<div class="fr-lpfeil">→</div>');
    const faecher = Object.keys(FAECHER).map((f) => '<div class="fr-fach"><b>' + FAECHER[f] + '</b><div class="fr-module">' + Array.from({ length: MODUL_ANZAHL }, (_, i) => { const id = f + (i + 1), st = lernStand(id); return '<button class="fr-lk klein ' + st + '"' + (st === 'zu' ? ' disabled' : '') + ' data-a="lektion" data-id="' + id + '">' + (st === 'fertig' ? '✓' : st === 'zu' ? '🔒' : '') + (i + 1) + '</button>'; }).join('→') + '</div></div>').join('');
    return '<p class="fr-klein">Jede bestandene Lektion gibt ' + LERN_LOHN.steine + ' Funkensteine. Erste Klasse braucht: ' + anfText(KLASSEN_ANF) + '</p><div class="fr-lbaum">' + spalten + '</div><h3>Fächer</h3>' + faecher +
      '<p><button class="fr-gross zweit" data-a="dank">Mitwirkende</button></p>';
  }
  function lektionHtml() {
    const L = LEKTIONEN[lektion.id];
    if (!L) return '<p class="fr-hinweis">Diese Lektion folgt bald. Hier lernst du später mit echten Aufgaben.</p>';
    if (lektion.i >= L.fragen.length) {
      const alle = lektion.richtig === L.fragen.length;
      return '<h3>' + (alle ? 'Geschafft! Alles richtig.' : lektion.richtig + ' von ' + L.fragen.length + ' richtig.') + '</h3><p>' + (alle ? 'Du hast „' + esc(L.titel) + '“ bestanden. +' + LERN_LOHN.steine + ' Funkensteine.' : 'Versuch es noch einmal. Alle Antworten müssen stimmen.') + '</p><div class="fr-reihe">' + (alle ? '' : '<button class="fr-gross" data-a="nochmal">Nochmal</button>') + '<button class="fr-gross zweit" data-a="oeffne" data-p="lernbuch">Zum Lernbuch</button></div>';
    }
    const F = L.fragen[lektion.i], beantwortet = lektion.antwort !== null;
    return '<p class="fr-klein">Frage ' + (lektion.i + 1) + ' von ' + L.fragen.length + '</p><h3>' + esc(F.f) + '</h3><div class="fr-antworten">' + F.a.map((t, i) => '<button class="fr-antwort' + (beantwortet ? (i === F.r ? ' richtig' : i === lektion.antwort ? ' falsch' : '') : '') + '"' + (beantwortet ? ' disabled' : '') + ' data-a="antwort" data-n="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      (beantwortet ? '<p class="fr-hinweis">' + (lektion.antwort === F.r ? 'Richtig! ' : 'Nicht ganz. ') + esc(F.e) + '</p><button class="fr-gross" data-a="weiter">Weiter</button>' : '');
  }
  function haendlerHtml(h) {
    const r = reiter === 'verkaufen' ? 'verkaufen' : 'kaufen';
    const tabs = '<div class="fr-tabs"><button data-a="reiter" data-r="kaufen" class="' + (r === 'kaufen' ? 'an' : '') + '">Kaufen</button><button data-a="reiter" data-r="verkaufen" class="' + (r === 'verkaufen' ? 'an' : '') + '">Verkaufen</button><span class="fr-geld">' + ikon('gold2', rp(24)) + h.gold + ' Gold</span></div>';
    if (r === 'kaufen') {
      const waren = [['trank', TRANK.name, TRANK.bild, TRANK.preis, 'Heilt ' + Math.round(TRANK.heil * 100) + ' % deines Lebens.', h.traenke]].concat(Object.keys(ESSEN).map((id) => [id, ESSEN[id].name, ESSEN[id].bild, ESSEN[id].preis, ESSEN[id].text, h.essen[id] || 0]));
      return tabs + '<div class="fr-waren">' + waren.map(([id, n, b, p, t, hast]) => '<div class="fr-ware">' + ikon(b, rp(48)) + '<div><h3>' + n + '</h3><p>' + t + '</p><small>Du hast ' + hast + '</small></div><button class="fr-gross" data-a="kaufe" data-id="' + id + '"' + (h.gold < p ? ' disabled' : '') + '>' + p + ' Gold</button></div>').join('') + '</div>';
    }
    const slots = h.inventar.map((g) => gegKachel(g, '<span class="fr-preis">' + gegPreis(g) + '</span>')).join('') || '<p>Deine Tasche ist leer.</p>';
    const kn = auswahl && h.inventar.indexOf(auswahl) >= 0 ? '<button class="fr-gross" data-a="verkaufe" data-id="' + auswahl.id + '">Verkaufen für ' + gegPreis(auswahl) + ' Gold</button>' : '';
    return tabs + '<div class="fr-spalten"><div class="fr-rechts"><div class="fr-raster">' + slots + '</div><button class="fr-gross zweit" data-a="verkaufeGrau">Alles Gewöhnliche verkaufen</button></div><div class="fr-links">' + detailHtml(auswahl, h, kn) + '</div></div>';
  }
  let schmiedErgebnis = null;
  function schmiedHtml(h) {
    const r = reiter === 'karten' || reiter === 'meister' ? reiter : 'aufwerten';
    const tabs = '<div class="fr-tabs"><button data-a="reiter" data-r="aufwerten" class="' + (r === 'aufwerten' ? 'an' : '') + '">Aufwerten</button><button data-a="reiter" data-r="karten" class="' + (r === 'karten' ? 'an' : '') + '">Karten</button><button data-a="reiter" data-r="meister" class="' + (r === 'meister' ? 'an' : '') + '">Meisterstücke</button><span class="fr-geld">' + ikon('gold2', rp(24)) + h.gold + ' · ' + ikon('funkenstein', rp(24)) + h.steine + '</span></div>';
    if (r === 'meister') return tabs + '<p class="fr-klein">Die beste Ausrüstung schmiedet Bruno nur für Lernende. Die Schlösser öffnest du im Lernbuch.</p><div class="fr-waren">' + MEISTERSTUECKE.map((M) => { const ok = anfPruefen(M.anf).ok && h.klasse !== 'neuling'; return '<div class="fr-ware">' + ikon(M.typ === 'waffe' ? 'iSchwert8' : 'iKristall', rp(48)) + '<div><h3 style="color:' + SELTENHEIT[M.sel].farbe + '">' + (ok ? '' : '🔒 ') + esc(M.name) + '</h3><p>Stufe ' + M.t + ', ' + SELTENHEIT[M.sel].name + ' · ' + M.gold + ' Gold, ' + M.steine + ' Funkensteine</p><small>' + anfText(M.anf) + '</small></div><button class="fr-gross" data-a="meister" data-id="' + M.id + '"' + (ok ? '' : ' disabled') + '>Schmieden</button></div>'; }).join('') + '</div>';
    const waffen = (r === 'karten' ? [h.waffe, h.ruestung].concat(h.inventar.filter((g) => g.klasse === h.klasse)) : [h.waffe].concat(h.inventar.filter((g) => g.typ === 'waffe' && g.klasse === h.klasse))).filter(Boolean);
    if (!auswahl || waffen.indexOf(auswahl) < 0 || (r !== 'karten' && auswahl.typ !== 'waffe')) auswahl = h.waffe;
    const g = auswahl;
    const wahl = '<div class="fr-raster klein">' + waffen.map((x) => gegKachel(x)).join('') + '</div>';
    if (!g) return tabs + '<p>Du hast keine Waffe.</p>';
    if (r === 'aufwerten') {
      const [a, b] = waffenSchaden(g);
      let mitte;
      if (g.klasse === 'neuling') mitte = '<p class="fr-hinweis">Das Übungsschwert lohnt sich nicht. Bestehe zuerst eine Prüfung bei einer Meisterin oder einem Meister. Dann bekommst du eine echte Waffe.</p>';
      else if (g.plus >= MAX_PLUS) mitte = '<p class="fr-hinweis">Diese Waffe ist schon +10. Stärker geht es nicht.</p>';
      else {
        const n = Object.assign({}, g, { plus: g.plus + 1 }), [c, d] = waffenSchaden(n);
        const st = aufwertSteine(g.plus), go = aufwertGold(g.plus, g.t), ch = AUFWERT_CHANCE[g.plus];
        mitte = '<div class="fr-aufwert"><div class="fr-amboss' + (schmiedErgebnis ? ' ' + schmiedErgebnis : '') + '">' + ikon(gegBild(g), rp(96)) + '<b>+' + g.plus + '</b></div>' +
          '<div class="fr-pfeil"><p><b>+' + g.plus + ' → +' + (g.plus + 1) + '</b></p><p>Schaden ' + a + '–' + b + ' → <b class="besser">' + c + '–' + d + '</b></p>' +
          '<p>Chance: <b>' + ch + ' %</b>' + (ch < 100 ? ' <small>(Misslingt es, sind Steine und Gold weg. Die Waffe bleibt.)</small>' : '') + '</p>' +
          '<p>Kosten: ' + ikon('funkenstein', rp(24)) + ' <b class="' + (h.steine < st ? 'schlechter' : '') + '">' + st + '</b> · ' + ikon('gold2', rp(24)) + ' <b class="' + (h.gold < go ? 'schlechter' : '') + '">' + go + '</b></p>' +
          (g.plus + 1 >= 7 ? '<p class="fr-klein">Ab +7 leuchtet die Waffe.</p>' : '') +
          '<button class="fr-gross" data-a="aufwerten"' + (h.steine < st || h.gold < go ? ' disabled' : '') + '>Aufwerten</button></div></div>';
      }
      return tabs + '<h3 style="color:' + gegFarbe(g) + '">' + esc(gegName(g)) + '</h3>' + mitte + '<p class="fr-klein">Wähle eine Waffe:</p>' + wahl;
    }
    const plaetze = SELTENHEIT[g.sel].plaetze;
    let s = '<h3 style="color:' + gegFarbe(g) + '">' + esc(gegName(g)) + '</h3><div class="fr-karten-plaetze">';
    for (let i = 0; i < plaetze; i++) { const c = g.karten[i]; s += '<div class="fr-kplatz' + (c ? ' voll' : '') + '">' + (c ? ikon('karteSelten', rp(40)) + '<small>' + esc(karteName(c)) + '<br>' + esc(karteText(c)) + '</small>' : '<small>frei</small>') + '</div>'; }
    s += '</div>';
    if (!plaetze) s += '<p class="fr-hinweis">Gewöhnliche Dinge haben keinen Kartenplatz. Seltene haben 1, epische 2, legendäre 3.</p>';
    const besitz = Object.keys(h.kartenBesitz).filter((id) => h.kartenBesitz[id] > 0);
    s += '<p class="fr-klein">Deine Karten (eine Karte bleibt für immer in der Waffe):</p><div class="fr-waren">' + (besitz.length ? besitz.map((id) => '<div class="fr-ware">' + ikon('karteSelten', rp(44)) + '<div><h3>' + esc(karteName(id)) + ' ×' + h.kartenBesitz[id] + '</h3><p>' + esc(karteText(id)) + '</p></div><button class="fr-gross" data-a="karte" data-id="' + id + '"' + (g.karten.length >= plaetze ? ' disabled' : '') + '>Einsetzen</button></div>').join('') : '<p>Du hast noch keine Karten. Monster lassen sie selten fallen.</p>') + '</div>';
    return tabs + s + '<p class="fr-klein">Wähle eine Waffe oder Rüstung:</p>' + wahl;
  }
  function buchHtml(h) {
    const r = reiter === 'karten' ? 'karten' : 'monster';
    const tabs = '<div class="fr-tabs"><button data-a="reiter" data-r="monster" class="' + (r === 'monster' ? 'an' : '') + '">Monster</button><button data-a="reiter" data-r="karten" class="' + (r === 'karten' ? 'an' : '') + '">Karten</button></div>';
    if (r === 'monster') {
      const ids = Object.keys(MONSTER), n = ids.filter((id) => h.buch.besiegt[id]).length;
      return tabs + '<p>' + n + ' von ' + ids.length + ' Monstern besiegt.</p><div class="fr-buch">' + ids.map((id) => { const m = MONSTER[id], b = h.buch.besiegt[id]; return '<div class="fr-bucheintrag' + (b ? '' : ' unbekannt') + (m.boss ? ' boss' : '') + '">' + ikon(m.bild, rp(48)) + '<b>' + (b ? esc(m.name) : '???') + '</b><small>' + (b ? 'Level ' + m.l + ' · besiegt: ' + b : 'Level ' + m.l) + '</small></div>'; }).join('') + '</div>';
    }
    const ids = Object.keys(KARTEN), n = ids.filter((id) => h.buch.karten[id]).length;
    return tabs + '<p>' + n + ' von ' + ids.length + ' Karten gefunden. Jedes Monster hat eine eigene Karte.</p><div class="fr-buch">' + ids.map((id) => { const b = h.buch.karten[id]; return '<div class="fr-bucheintrag' + (b ? '' : ' unbekannt') + '">' + ikon(MONSTER[id].bild, rp(48)) + '<b>' + (b ? esc(karteName(id)) : '???') + '</b><small>' + (b ? esc(karteText(id)) : 'noch nicht gefunden') + '</small></div>'; }).join('') + '</div>';
  }
  function dialogHtml(o) {
    const h = S.held, P = o.klasse && PRUEFUNGEN[o.klasse];
    let text = '', kn = '';
    const tschuess = '<button class="fr-gross zweit" data-a="zu">Tschüss</button>';
    if (o.rolle === 'rektorin') { text = 'Willkommen in der Akademie Funkenhain! Hier gibt es Unterricht. Für bestandene Prüfungen bekommst du Funkensteine. Im Lernbuch siehst du, was du lernen kannst und was es freischaltet.'; kn = '<button class="fr-gross" data-a="oeffne" data-p="lernbuch">Lernbuch</button>'; }
    else if (o.rolle === 'schmied') {
      if (!h.schmiedGeschenk) { text = 'Ich bin Bruno, der Schmied. Mit Funkensteinen und Gold mache ich deine Waffe stärker. Hier, zwei Funkensteine zum Ausprobieren!'; kn = '<button class="fr-gross" data-a="geschenk">Danke!</button>'; }
      else { text = 'Bring mir Funkensteine und Gold. Dann wird deine Waffe stärker. Ab +7 leuchtet sie sogar.'; kn = '<button class="fr-gross" data-a="oeffne" data-p="schmied">Zur Schmiede</button>'; }
    } else if (o.rolle === 'haendler') { text = 'Hallo! Ich habe Heiltränke und Essen. Und ich kaufe dir Beute ab, die du nicht brauchst.'; kn = '<button class="fr-gross" data-a="oeffne" data-p="haendler">Zum Laden</button>'; }
    else if (o.rolle === 'koch') text = 'Essen verändert, wie du dich fühlst. Apfel und Pizza machen gute Laune. Brot macht ruhig. Honig macht wach. Probier es aus!';
    else if (o.rolle === 'meister') {
      const p = h.pruefung, waffe = o.klasse === 'krieger' ? 'Schwert und Schild' : o.klasse === 'jaeger' ? 'Pfeil und Bogen' : 'Zauberstab und Feuerball';
      const name = KLASSEN[o.klasse][h.koerper === 'w' ? 'nameF' : 'name'];
      const st2 = STUFE2[o.klasse];
      if (h.klasse !== 'neuling' && h.klasse === o.klasse && h.stufe < 2) { const r = anfPruefen(st2.anf); text = 'Die nächste Stufe heißt ' + (h.koerper === 'w' ? st2.nameF : st2.name) + '. ' + (r.ok ? 'Du bist bereit!' : 'Dafür fehlt dir noch: ' + r.fehlt.join(', ') + '.'); if (r.ok) kn = '<button class="fr-gross" data-a="aufstieg">Aufsteigen</button>'; }
      else if (h.klasse !== 'neuling') text = h.klasse === o.klasse ? 'Weiter so! Die Puppen sind immer für dich da.' : 'Du gehst schon einen anderen Weg. Aber üben darfst du hier trotzdem.';
      else if (p && p.klasse === o.klasse) {
        if (pruefungFertig() && !anfPruefen(KLASSEN_ANF).ok) { text = 'Die praktische Prüfung hast du geschafft! Für die Klasse fehlt noch: ' + anfPruefen(KLASSEN_ANF).fehlt.join(', ') + '. Das lernst du im Lernbuch bei der Rektorin.'; kn = '<button class="fr-gross" data-a="oeffne" data-p="lernbuch">Lernbuch</button>'; }
        else if (pruefungFertig()) { text = 'Du hast es geschafft! Bist du bereit? Dann bist du ab jetzt ' + name + '.'; kn = '<button class="fr-gross" data-a="abschluss" data-k="' + o.klasse + '">Prüfung abschließen</button>'; }
        else text = 'Deine Prüfung läuft. Auf der Nebelwiese: ' + p.n + ' von ' + P.n + ' ' + P.zielText + '. ' + (p.elite ? P.elite.name + ' ist besiegt.' : 'Und besiege ' + P.elite.name + '.');
      } else if (h.level < PRUEFUNG_LEVEL) text = 'Ich bin ' + o.name + '. Hier lernst du ' + waffe + '. Stell dich auf den Platz und probier es an den Puppen. Komm wieder, wenn du Level ' + PRUEFUNG_LEVEL + ' bist. Dann darfst du die Prüfung machen.';
      else {
        text = (p ? 'Du machst gerade die Prüfung bei ' + PRUEFUNGEN[p.klasse].meister + '. Du kannst auch wechseln. ' : 'Du bist bereit für die Prüfung! ') + 'Besiege auf der Nebelwiese ' + P.n + ' ' + P.zielText + ' und das starke Monster ' + P.elite.name + '. Dann komm zurück. Danach bist du ' + name + '.';
        kn = '<button class="fr-gross" data-a="pruefung" data-k="' + o.klasse + '">' + (p ? 'Wechseln' : 'Prüfung beginnen') + '</button>';
      }
    }
    const qid = Object.keys(QUESTS).find((id) => QUESTS[id].von === questGeber(o) && !h.questsFertig[id]);
    if (qid) {
      const Q = QUESTS[qid];
      if (!h.quests[qid]) { text += ' Ich habe eine Aufgabe: ' + Q.text; kn += '<button class="fr-gross" data-a="quest" data-id="' + qid + '">Aufgabe annehmen</button>'; }
      else if (questFertig(qid)) { text = 'Du hast es geschafft: ' + Q.name + '! Danke dir.'; kn = '<button class="fr-gross" data-a="abgeben" data-id="' + qid + '">Belohnung holen</button>' + kn; }
      else text += ' (Aufgabe „' + Q.name + '“ läuft noch.)';
    }
    return '<div class="fr-panel dialog"><div class="fr-dialog">' + ikon(o.bild, rp(96)) + '<div><h2>' + esc(o.name) + '</h2><p>' + esc(text) + '</p><div class="fr-reihe">' + kn + tschuess + '</div></div></div></div>';
  }

  // ---------- Startbildschirm ----------
  function startbild({ hatStand, weiter, neu }) {
    const s = el('div', 'fr-start');
    let koerper = 'm', haar = 0, haut = 'mittel'; const HN = 45;
    s.innerHTML = '<div class="fr-start-karte"><div class="fr-titel"><span>Funken</span>reich</div><p class="fr-unter">Ein Abenteuer der Akademie Funkenhain</p>' +
      '<div class="fr-start-mitte"><canvas width="160" height="160"></canvas><div class="fr-wahl">' +
      '<p>Wie siehst du aus?</p><div class="fr-reihe"><button data-k="m">Junge</button><button data-k="w">Mädchen</button></div>' +
      '<p>Haut</p><div class="fr-reihe"><button data-t="hell">1</button><button data-t="mittel">2</button><button data-t="braun">3</button><button data-t="dunkel">4</button></div><p>Haare</p><div class="fr-reihe"><button data-h="-1">◀</button><span class="fr-haar">1 / 45</span><button data-h="1">▶</button></div></div></div>' +
      '<p class="fr-klein">Du beginnst als Neuling in der Akademie. Deine Klasse wählst du später: Schwert, Bogen oder Zauber.</p>' +
      '<div class="fr-reihe">' + (hatStand ? '<button class="fr-gross" data-s="weiter">Weiterspielen</button><button class="fr-gross zweit" data-s="neu">Neu beginnen</button>' : '<button class="fr-gross" data-s="neu">Los geht\'s!</button>') + '</div></div>';
    wurzel.appendChild(s);
    const c = $('canvas', s), x = c.getContext('2d');
    const zeichne = () => { x.imageSmoothingEnabled = false; x.clearRect(0, 0, 160, 160); zeichneFigur(x, heldFigur({ klasse: 'neuling', koerper, haar, haut, waffe: { t: 1 }, ruestung: { t: 1 } }), 'walk', 2, 0, 80, 156, 2.4); s.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('an', b.dataset.k === koerper)); s.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('an', b.dataset.t === haut)); $('.fr-haar', s).textContent = (haar + 1) + ' / ' + HN; };
    zeichne();
    s.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      ton.entsperren(); ton.play('klick');
      if (b.dataset.k) { koerper = b.dataset.k; zeichne(); }
      if (b.dataset.h) { haar = (haar + HN + +b.dataset.h) % HN; zeichne(); }
      if (b.dataset.t) { haut = b.dataset.t; zeichne(); }
      if (b.dataset.s === 'weiter') { s.remove(); weiter(); }
      if (b.dataset.s === 'neu') {
        if (hatStand && !b.dataset.sicher) { b.dataset.sicher = '1'; b.textContent = 'Wirklich? Dein Stand wird gelöscht.'; return; }
        s.remove(); neu({ koerper, haar, haut });
      }
    });
  }

  // Ereignisse aus dem Spiel
  S.aus = (name, d) => {
    if (name === 'meldung') meldung(d);
    else if (name === 'banner') banner(d);
    else if (name === 'gebiet') gebiet(d);
    else if (name === 'dialog') oeffne('dialog', d);
    else if (name === 'interaktion') { benutzenKnopf.textContent = d ? d.text : ''; benutzenKnopf.classList.toggle('an', !!d); }
    else if (name === 'tasche' && offen === 'tasche') zeichnePanel();
  };
  const tasten = (c) => {
    if (c === 'Escape') { if (offen) { schliesse(); return true; } return false; }
    if (c === 'KeyI') { if (offen === 'tasche') schliesse(); else if (!offen) oeffne('tasche'); return true; }
    if (c === 'KeyM') { if (offen === 'lernbuch') schliesse(); else if (!offen) oeffne('lernbuch'); return true; }
    if (c === 'KeyB') { if (offen === 'buch') schliesse(); else if (!offen) oeffne('buch'); return true; }
    return false;
  };
  return { aktualisiere, startbild, oeffne, schliesse, tasten, get offen() { return offen; } };
}
