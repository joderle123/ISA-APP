// Test: REAL-TALK-Aktivitäten im eigenen Fenster (kurs/). Code im 🎟-Fenster eingeben, Aktivität automatisch durchspielen
// (SPIELART=gut: echte Tankstellen, ruhig bleiben · SPIELART=schlecht: Fake-Karten, laut werden, Auslöser zuerst tippen),
// ehrlichen Teil ausfüllen, Blatt erzeugen (PNG/PDF), Resümee in der Lehrer-Ansicht prüfen (private Felder fehlen).
// Aufruf: node build-lycee.mjs && node tests/lycee-kurs.mjs [CODE]   · BILDER=1 → Bildschirmfotos nach SHOTS (iPad quer, 2×)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { TAGE, T } from '../src/lycee/kurs/tank-daten.js';
import { SZENEN, KEHR, MARKT } from '../src/lycee/kurs/stark.js';
import { MOMENTE, LEITERN, REGLER } from '../src/lycee/kurs/wort.js';
import { WER, NOAH, WETTE } from '../src/lycee/kurs/steuer.js';
import { KARTEN, LAEUFE } from '../src/lycee/kurs/alarm.js';
import { WUTKARTEN } from '../src/lycee/kurs/misch.js';
import { ZONEN_CHECK } from '../src/lycee/kurs/zahl.js';
import { DINGE } from '../src/lycee/kurs/kalt.js';
import { UMBAU } from '../src/lycee/kurs/satz.js';
import { LIO } from '../src/lycee/kurs/beweis.js';
import { KLEIN } from '../src/lycee/kurs/neu.js';
import { MOMENTE as KO_M, RUNDEN as KO_R, BILDER as KO_B } from '../src/lycee/kurs/koerper.js';
import { FALLE as ICH_F, STREIFEN as ICH_S } from '../src/lycee/kurs/ich.js';
import { MYTHEN as SP_M, STOPPS as SP_S } from '../src/lycee/kurs/stopp.js';
import { PLAKAT as EU_P } from '../src/lycee/kurs/eule.js';
import { LINIEN as AN_L } from '../src/lycee/kurs/anfang.js';
import { SZENEN as BN_S } from '../src/lycee/kurs/buehne.js';
import { AUSSAGEN as SCR_A } from '../src/lycee/kurs/scroll.js';
import { SENDEN as ON_S, SAETZE as ON_T } from '../src/lycee/kurs/online.js';
import { SCHLAGZEILEN as FK_Z } from '../src/lycee/kurs/fake.js';
import { AMIRA as NA_A } from '../src/lycee/kurs/nacht.js';
import { LEER as FU_L } from '../src/lycee/kurs/futter.js';
import { STUEHLE as EN_S } from '../src/lycee/kurs/ende.js';
import { SKILLS as AM_SKILLS, passt as amPasst } from '../src/lycee/kurs/ampel.js';
const AMPEL_OK = Object.fromEntries(AM_SKILLS.map((k) => [k.id, { gruen: amPasst(k.id, 'gruen'), gelb: amPasst(k.id, 'gelb'), rot: amPasst(k.id, 'rot') }]));

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
const CODE = process.argv[2] || 'TANK-6';
const ART = process.env.SPIELART || 'gut';
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 400) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: process.env.BILDER ? 2 : 1, hasTouch: true })).newPage();
page.setDefaultTimeout(120000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
let bildNr = 0;
const bild = async (n) => { if (process.env.BILDER) await page.screenshot({ path: join(SHOTS, 'kurs-' + CODE + '-' + ART + '-' + String(++bildNr).padStart(2, '0') + '-' + n + '.png') }); };

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.km);
await page.evaluate(() => { window.__kursSchnell = true; });   // Zeit-Übungen (Puls, Atem) im Test zehnmal schneller
// Einstieg wegklicken (wie lycee-missionen.mjs)
for (let i = 0; i < 400; i++) {
  const s = await L(() => {
    const d = document.querySelector('.ly-dialog:not([hidden])');
    if (d) { const o = d.querySelector('.ly-d-optionen [data-i]'); if (o) { o.click(); return 'wahl'; } const w = d.querySelector('.ly-d-weiter'); if (w) { w.click(); return 'weiter'; } }
    const vo = document.querySelector('.mv-voraus'); if (vo) { vo.click(); return 'voraus'; }
    const sb = document.querySelector('.mv-such .mv-bild');
    if (sb && !sb.classList.contains('aus')) {
      const z = JSON.parse(sb.dataset.ziele || '[]'); window.__sk = window.__sk || [];
      const q = z.find((q) => q[3] && !window.__sk.includes(q[0]));
      if (q) { window.__sk.push(q[0]); const b = sb.getBoundingClientRect(); sb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: b.left + q[1] * b.width, clientY: b.top + q[2] * b.height })); }
      return 'such';
    }
    const w = document.querySelector('.ly-ebene:not([hidden]) .sz-weiter, .ly-ebene:not([hidden]) .ly-primaer'); if (w) { w.click(); return 'weiter'; }
    return LYCEE.imGespraech ? 'gespraech' : '';
  });
  if (!s) break;
  await page.waitForTimeout(s === 'such' ? 700 : 150);
}
await L(() => { for (let i = 0; i < 5 && LYCEE.ui.ebeneArt(); i++) LYCEE.ui.ebeneZu(); });

// Code eingeben
await page.click('[data-k="mission"]'); await page.waitForTimeout(300);
await page.fill('.km-code:not(.km-partner) input', CODE.toLowerCase().replace('-', ' ')); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(300);
check('Karte zeigt die Aktivität', await L(() => /eigenes Fenster/.test((document.querySelector('.km-karte') || {}).textContent || '')));
await page.click('.km-karte [data-a="los"]'); await page.waitForTimeout(400);
check('Eigenes Vollbild-Fenster offen', await L(() => LYCEE.ui.ebeneArt() === 'kurs' && !!document.querySelector('.kr .kr-buehne')));
await bild('uebersicht');

// ---------- Fahrer: eine Aktion je Aufruf, entscheidet nach Spielart ----------
const ECHT = Object.values(TAGE).flatMap((t) => t.abschnitte.flatMap((a) => (a.karten || []).filter((k) => k.echt).map((k) => k.id)));
const FAKE = Object.values(TAGE).flatMap((t) => t.abschnitte.flatMap((a) => (a.karten || []).filter((k) => k.fake).map((k) => k.id)));
const ZIEL = Object.fromEntries(Object.values(TAGE).flatMap((t) => t.abschnitte.flatMap((a) => (a.karten || []).map((k) => [k.id, k.ziel || Object.keys(k.wirkt)[0]]))));
const GEF = Object.fromEntries(Object.values(T).map((t) => [t.gef, t.id]));
GEF.muede = 'koerper';
async function aktion() {
  return L(({ ART, ECHT, FAKE, ZIEL, GEF, SZENEN, KEHR, MARKT, MOMENTE, LEITERN, REGLER, WER, NOAH, WETTE, KARTEN, LAEUFE, WUTKARTEN, ZONEN_CHECK, DINGE, AMPEL_OK, UMBAU, LIO, KLEIN, KO, ICH, SP, EU, AN, BN, SCR, ON, FK, NA, FU, EN }) => {
    const s = document.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
    const ueber = document.querySelector('.kr-ueber'); if (ueber) { const b = ueber.querySelector('[data-e="ok"], [data-u="zu"], [data-f="1"]'); if (b) { b.click(); return 'ueber'; } }
    const k = (x) => s.querySelector(x);
    if (k('.kr-blatt')) return 'warten';   // Blatt wird noch gezeichnet – nicht vorher „Fertig“ tippen
    const frei = (b) => b && !b.disabled && !b.classList.contains('zu') && !b.classList.contains('gewaehlt');
    const druck = (b, n) => { b.click(); return n; };
    const signalTank = () => { const f = s.querySelector('.tk-figur svg'); const g = f ? (f.getAttribute('aria-label') || '').split(': ')[1] : ''; return GEF[g] || null; };
    window.__auto = window.__auto || { schritte: 0, gesehen: {} };
    window.__auto.schritte++;
    // Rückspulen
    const momente = [...s.querySelectorAll('.tk-moment:not([disabled])')].filter((b) => !b.className.match(/ausloeser|teil|folge|nein|ursache/));
    if (momente.length) { const b = ART === 'gut' ? momente[momente.length - 1] : momente[0]; return druck(b, 'spulen'); }
    const knopf = (w) => { const b = s.querySelector('.tk-knoepfe [data-w="' + w + '"], .kr-knoepfe [data-w="' + w + '"]'); return frei(b) ? b : null; };
    // Allgemeine Übersicht (bausteine.ablauf)
    if (k('.ab-teile')) {
      const h = s.querySelector('.kr-hero [data-w^="t"]'); if (h) return druck(h, 'teil-start');
      const sch = s.querySelector('.ab-teile [data-w="schluss"]:not(.zu)'); if (sch && !/✓/.test(sch.textContent)) return druck(sch, 'schluss');
      return 'uebersicht-fertig';
    }
    // Grauzone: Eimer, dann wie sicher
    const eimer = [...s.querySelectorAll('.gz-e:not([disabled])')];
    if (eimer.length) return druck(eimer[ART === 'gut' ? 0 : eimer.length - 1], 'grauzone');
    const sicher = [...s.querySelectorAll('.gz-sicher:not([hidden]) [data-s]:not([disabled])')];
    if (sicher.length) return druck(sicher[ART === 'gut' ? 1 : 2], 'sicher');
    // heißer Stuhl: „Weiter“ halten (gut) oder antworten
    const halten = s.querySelector('[data-halten]');
    if (halten && halten.isConnected && !halten.disabled) {
      if (ART === 'gut' || window.__auto.schritte % 2) { const r = halten.getBoundingClientRect(); halten.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 5, clientY: r.top + 5 })); setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })), 1500); return 'halten'; }
      const a = s.querySelector('.st-wahl [data-w]'); if (a) return druck(a, 'antwort');
    }
    // 5-4-3-2-1
    const haken = [...s.querySelectorAll('.sn-feld:not(.an) [data-h]')];
    if (haken.length) { haken.forEach((b) => b.click()); return 'sinne'; }
    // Skala
    const sk = s.querySelector('.sk-leiste');
    if (sk && !sk.querySelector('.an')) return druck(sk.querySelector('[data-v="' + (ART === 'gut' ? (window.__auto.skala = (window.__auto.skala || 0) + 1) === 1 ? 7 : 3 : 5) + '"]'), 'skala');
    // BUS-12: Gruppen-Ampel und Eisberg
    const bsw = [...s.querySelectorAll('.bs-wahl:not([disabled])')];
    if (bsw.length && !window.__auto.ampel) {
      window.__auto.ampel = 1;
      bsw.forEach((b) => { const tds = [...b.closest('tr').querySelectorAll('td')]; const gruen = tds.every((td) => /61, 220, 151/.test(getComputedStyle(td).backgroundColor)); if (ART === 'gut' ? gruen : true) b.click(); });
      return 'ampel-wahl';
    }
    const ebw = [...s.querySelectorAll('.eb-wahl .kr-wahl:not([disabled])')];
    if (ebw.length) { const b = ART === 'gut' ? (ebw.find((x) => x.dataset.k === 'gut') || ebw[0]) : (ebw.find((x) => x.dataset.k === 'schlecht' || x.dataset.k === 'x') || ebw[0]); return druck(b, 'eisberg:' + b.dataset.k); }
    // LOTSE-3: Feld (kürzester Weg), Augen zu, Bis 20
    const feld = s.querySelector('.lo-feld');
    if (feld && s.querySelector('.lo-b:not([disabled])')) {
      const streich = s.querySelector('[data-w="streich"]');
      if (streich && ART === 'schlecht') return druck(streich, 'streich');
      const [x, y, r] = feld.dataset.pos.split(',').map(Number);
      const zellen = [...feld.querySelectorAll('.lo-z')]; const hind = (i, j) => i < 0 || j < 0 || i >= 8 || j >= 6 || zellen[j * 8 + i].classList.contains('hind');
      const ziel = zellen.findIndex((z) => z.textContent === '⚽'); const zx = ziel % 8, zy = Math.floor(ziel / 8);
      const D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const vor = {}; const q = [[x, y]]; vor[x + ',' + y] = null;
      while (q.length) { const [i, j] = q.shift(); if (i === zx && j === zy) break; for (const [dx, dy] of D) { const k = (i + dx) + ',' + (j + dy); if (!(k in vor) && !hind(i + dx, j + dy)) { vor[k] = [i, j]; q.push([i + dx, j + dy]); } } }
      let k = zx + ',' + zy, n = vor[k]; while (n && !(n[0] === x && n[1] === y)) { k = n.join(','); n = vor[k]; }
      const [nx, ny] = k.split(',').map(Number); const want = D.findIndex(([dx, dy]) => dx === nx - x && dy === ny - y);
      const cmd = want === r ? 'eins' : (want === (r + 1) % 4 ? 'rechts' : 'links');
      return druck(s.querySelector('.lo-b[data-w="' + cmd + '"]'), 'lotse:' + cmd);
    }
    const az = s.querySelector('.az-dunkel');
    if (az && s.querySelector('.az-b:not([disabled])')) { const sicher = az.dataset.s === '1'; const w = ART === 'gut' ? (sicher ? 'folgen' : 'stopp') : 'folgen'; return druck(s.querySelector('.az-b[data-w="' + w + '"]'), 'augen:' + w); }
    const ich = s.querySelector('[data-ich]:not([disabled])');
    if (ich) { if (!s.querySelector('.z20-p.luft, .z20-p.spricht') && +(s.querySelector('.z20-meins b') || {}).textContent < 5 && (window.__auto.ichZeit || 0) < performance.now() - 1200) { window.__auto.ichZeit = performance.now(); ich.click(); return 'ich'; } return 'warten'; }
    // STARK-24: Akte, Kehrseite, Stärken-Markt, Baum
    const szk = [...s.querySelectorAll('.stk-karten [data-k]:not([disabled])')];
    if (szk.length) {
      const texte = szk.map((b) => b.dataset.k); const sz = SZENEN.find((x) => x.karten.every((t) => texte.includes(t)));
      if (szk.filter((b) => b.classList.contains('an')).length < 2) { const b = szk.find((x) => !x.classList.contains('an') && (ART === 'gut' ? sz.passt.includes(x.dataset.k) : !sz.passt.includes(x.dataset.k))); if (b) return druck(b, 'akte:' + b.dataset.k); }
    }
    const laut = s.querySelector('.kr-raster .kr-wahl[data-w]:not([disabled])');
    if (laut && /laut im Unterricht/.test((s.querySelector('.kr-h2') || {}).textContent || '')) return druck(ART === 'gut' ? laut : s.querySelectorAll('.kr-raster .kr-wahl')[2], 'laut');
    const szl = [...s.querySelectorAll('.stk-l:not([disabled])')];
    if (szl.length) {
      const l = szl[0]; const i = +l.dataset.l; l.click();
      if (ART === 'schlecht' && !window.__auto['kf' + i]) { window.__auto['kf' + i] = 1; const falsch = [...s.querySelectorAll('.stk-r:not([disabled])')].find((r) => r.dataset.r !== KEHR[i][1]); if (falsch) { falsch.click(); return 'paar-falsch'; } }
      s.querySelector('.stk-r[data-r="' + KEHR[i][1] + '"]').click(); return 'paar';
    }
    const szK = [...s.querySelectorAll('.stk-k:not([disabled])')];
    if (szK.length) {
      const p = MARKT.find((m) => m.n === (s.querySelector('.stk-person h2') || {}).textContent);
      if (!s.querySelector('.stk-k.an')) { const b = szK.find((x) => ART === 'gut' ? (p.pb ? p.pb[0] : p.passt).includes(x.dataset.k) : !p.passt.includes(x.dataset.k)) || szK[0]; return druck(b, 'markt-karte:' + b.dataset.k); }
      if (!s.querySelector('.stk-b.an') && (ART === 'gut' || s.querySelector('.tk-rueck .kt-blase'))) return druck(s.querySelector('.stk-b'), 'markt-beweis');
    }
    const szw = [...s.querySelectorAll('.stk-wahl [data-s]')];
    if (szw.length) {
      const n = szw.filter((b) => b.classList.contains('an')).length;
      if (ART === 'gut' && !window.__auto.eigen) { window.__auto.eigen = 1; s.querySelector('.stk-eigen').value = 'kann gut kochen'; s.querySelector('[data-plus]').click(); return 'eigene-staerke'; }
      if (n < (ART === 'gut' ? 6 : 3)) { const b = szw.find((x) => !x.classList.contains('an')); return druck(b, 'staerke:' + b.dataset.s); }
    }
    const weil = [...s.querySelectorAll('[data-weil]')];
    if (weil.length && !window.__auto.weil) {
      window.__auto.weil = 1;
      if (ART === 'gut') weil.slice(0, 4).forEach((t, i) => { t.value = ['ich jeden Tag für meinen Bruder koche', 'ich nach dem Streit zuerst geschrieben habe', 'ich beim Basketball nie aufgebe', 'ich Lea zugehört habe'][i]; t.dispatchEvent(new Event('input', { bubbles: true })); });
      [...s.querySelectorAll('[data-wz]')].slice(0, ART === 'gut' ? 3 : 1).forEach((b) => b.click());
      return 'weil-wurzeln';
    }
    const bm = s.querySelector('.bm-cv');
    if (bm) {
      window.__auto.bm = (window.__auto.bm || 0) + 1;
      const r = bm.getBoundingClientRect(); const pe = (t, x, y) => bm.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + x * r.width, clientY: r.top + y * r.height, pointerId: 1, button: 0 }));
      if (window.__auto.bm === 1) { s.querySelector('[data-thema="herbst"]').click(); return 'baum-thema'; }
      if (window.__auto.bm === 2) { pe('pointerdown', 0.5, 0.17); [0.25, 0.32, 0.38].forEach((y, i) => pe('pointermove', 0.5 - i * 0.04, y)); pe('pointerup', 0.38, 0.38); return 'baum-schieben'; }
      if (window.__auto.bm === 3 && ART === 'gut') { s.querySelector('[data-stift="#ffd166"]').click(); pe('pointerdown', 0.1, 0.1); for (let i = 1; i < 12; i++) pe('pointermove', 0.1 + i * 0.02, 0.1 + Math.sin(i) * 0.03); pe('pointerup', 0.32, 0.1); return 'baum-malen'; }
    }
    // WORT-6: Übersetzer, Laut-Leiter, Regler, eigenes Wort
    const woo = [...s.querySelectorAll('.wo-wahl [data-o]:not([disabled])')];
    if (woo.length && !s.querySelector('.wo-wahl .an')) {
      const texte = woo.map((b) => b.dataset.o); const m = MOMENTE.find((x) => x.optionen.every((t) => texte.includes(t)));
      const b = woo.find((x) => ART === 'gut' ? m.passt.includes(x.dataset.o) : !m.passt.includes(x.dataset.o)); return druck(b, 'uebersetzen:' + b.dataset.o);
    }
    const pool = [...s.querySelectorAll('.wo-pool [data-p]:not([disabled])')];
    if (pool.length) {
      const voll = (id) => s.querySelectorAll('.wo-leiter[data-l="' + id + '"] .wo-sprosse.neu').length;
      if (ART === 'schlecht' && (window.__auto.woF = (window.__auto.woF || 0) + 1) <= 2) { pool[0].click(); const l = LEITERN.find((x) => !x.woerter.includes(pool[0].dataset.p)); s.querySelector('.wo-leiter[data-l="' + l.id + '"]').click(); return 'leiter-falsch'; }
      for (const b of pool) { const l = LEITERN.find((x) => x.woerter.includes(b.dataset.p)); if (l.woerter.indexOf(b.dataset.p) === voll(l.id)) { b.click(); s.querySelector('.wo-leiter[data-l="' + l.id + '"]').click(); return 'leiter:' + b.dataset.p; } }
    }
    const stufen = [...s.querySelectorAll('.wo-stufe:not([disabled])')];
    if (stufen.length && !s.querySelector('.wo-stufe.an')) {
      const r = REGLER.find((x) => x.t === (s.querySelector('.gz-fall p') || {}).textContent);
      const st = ART === 'gut' ? r.ok[0] : stufen.length - 1; return druck(s.querySelector('.wo-stufe[data-st="' + st + '"]'), 'stufe:' + st);
    }
    const ew = s.querySelector('[data-e="wort"]');
    if (ew && !window.__auto.eigenWort) {
      window.__auto.eigenWort = 1;
      if (ART === 'gut') { const f = (sel, v) => { const t = s.querySelector(sel); t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); }; f('[data-e="wort"]', 'saudade'); f('[data-e="sprache"]', 'Portugiesisch'); f('[data-d="0"]', 'vermissen'); f('[data-d="1"]', 'traurig'); f('[data-d="2"]', 'schön'); }
      return 'eigenes-wort';
    }
    // STEUER-5: Pult ausprobieren, Wer fährt?, Abschaffen, Noah, Pult-Wette
    if (s.querySelector('.stu-buehne')) { const n = s.querySelector('.stu-buehne .stu-sitz:not(.gesehen)'); if (n) return druck(n, 'pult:' + n.dataset.p); }
    const sitze = [...s.querySelectorAll('.stu-sitz:not([disabled])')];
    if (sitze.length && !s.querySelector('.stu-buehne')) {
      const sitz = (id) => s.querySelector('.stu-sitz[data-p="' + id + '"]');
      const text = (sel) => ((s.querySelector(sel) || {}).textContent || '');
      if (s.querySelector('.qz-uhr')) { const f = WER.find((x) => text('.qz-frage p[data-vor]').includes(x.r)); return druck(ART === 'gut' ? sitz(f.p) : sitze.find((b) => b.dataset.p !== f.p), 'wer-faehrt'); }
      if (s.querySelector('.stu-pult.wette')) {
        const w = WETTE.find((x) => text('.gz-fall p').includes(x.t)); const z = {}; Object.values(w.npc).forEach((p) => { z[p] = (z[p] || 0) + 1; }); const top = Object.keys(z).sort((a, b) => z[b] - z[a])[0];
        if (/^1/.test(text('.stu-schritt'))) return druck(sitz(ART === 'gut' ? top : 'lw'), 'wette-tipp');
        return druck(sitz(ART === 'gut' ? top : 'ekel'), 'wette-meins');
      }
      if (/abschaffen/.test(text('.kr-h2'))) return druck(sitz('angst'), 'abschaffen');
      if (/Controller/.test(text('.gz-fall p'))) return druck(sitz(ART === 'gut' ? 'wut' : 'freude'), 'controller');
      const m = NOAH.find((x) => text('.gz-fall p').includes(x.t)); if (m) return druck(sitz(ART === 'gut' ? m.ok[0] : 'freude'), 'noah');
    }
    const aufB = s.querySelector('[data-w="auf"]'); if (aufB) return druck(aufB, 'unter-egal');
    const noch = s.querySelector('.stu-noch:not([disabled])'); if (noch) return druck(s.querySelector('.stu-noch[data-w="nein"]'), 'noch');
    const bisschen = s.querySelector('.kr-raster [data-w="bisschen"]:not([disabled])'); if (bisschen) return druck(ART === 'gut' ? bisschen : s.querySelector('.kr-raster [data-w="egal"]'), 'noah-antwort');
    // ALARM-3: Körper-Karte, Scanner, erstes Signal
    const fertigK = s.querySelector('.al-karte ~ .tk-knoepfe [data-w="fertig"], .tk-knoepfe [data-w="fertig"]');
    if (s.querySelector('.al-karte') && fertigK && fertigK.disabled) {
      const k = KARTEN.find((x) => ((s.querySelector('.kr-h2') || {}).textContent || '').includes(x.t));
      const G = { armL: 'arme', armR: 'arme', handL: 'haende', handR: 'haende', beinL: 'beine', beinR: 'beine' };
      const zonen = [...s.querySelectorAll('.al-karte > .al-koerper .al-zone')];
      (ART === 'gut' ? zonen.filter((z) => k.heiss.includes(G[z.dataset.z] || z.dataset.z)) : zonen.filter((z) => z.dataset.z === 'beinL')).forEach((z) => z.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      return 'koerperkarte';
    }
    const scanZ = s.querySelector('.al-scanfig') && !s.querySelector('.tk-knoepfe [data-w]');
    if (scanZ) { const reihe = ART === 'gut' ? ['handL', 'hals', 'brust', 'bauch'] : ['beinL', 'armL', 'bauch', 'kopf', 'brust', 'hals']; const z = reihe.map((id) => s.querySelector('.al-scanfig .al-zone[data-z="' + id + '"]:not(.gescannt)')).find(Boolean); if (z) { z.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'scan'; } }
    const lina = s.querySelector('.kr-raster:not(.am-gelb) [data-w="raus"]:not([disabled])'); if (lina && s.querySelector('.kr-raster [data-w="laecheln"]')) return druck(ART === 'gut' ? lina : s.querySelector('.kr-raster [data-w="laecheln"]'), 'lina');
    const stoppB = s.querySelector('.al-stopp:not([disabled])');
    if (stoppB && s.querySelector('.al-leiter')) {
      const l = LAEUFE.find((x) => ((s.querySelector('.kr-h2') || {}).textContent || '').includes(x.t)); const i = s.querySelectorAll('.al-stufe:not([hidden])').length - 1;
      const stopp = ART === 'gut' ? l.schritte[i].signal : i >= l.schritte.length - 2;
      return druck(stopp ? stoppB : s.querySelector('.tk-knoepfe [data-w="weiter"]'), stopp ? 'stopp' : 'schritt');
    }
    const tat = s.querySelector('.al-taten [data-t]:not([disabled])'); if (tat) return druck(tat, 'tat');
    // MISCH-10: Torte, Wut-Übersetzer, Amira, Klappkarte
    const regler = [...s.querySelectorAll('.mi-regler input[type="range"]:not([disabled])')];
    if (regler.length && !window.__auto.torte) { window.__auto.torte = 1; if (ART === 'gut') regler.forEach((r, i) => { r.value = [3, 4, 5, 3][i]; r.dispatchEvent(new Event('input', { bubbles: true })); }); return 'torte'; }
    const nein = s.querySelector('.kr-raster [data-w="nein"]:not([disabled])'); if (nein && s.querySelector('.mi-torten')) return druck(ART === 'gut' ? nein : s.querySelector('.kr-raster [data-w="ja"]'), 'entscheiden');
    const dar = s.querySelector('.mi-darunter [data-d]:not([disabled])');
    if (dar) { const k = WUTKARTEN.find((x) => ((s.querySelector('.mi-laut') || {}).textContent || '').includes(x.laut)); const d = ART === 'gut' ? k.oft[0] : (k.oft.includes('hilflos') ? 'scham' : 'hilflos'); return druck(s.querySelector('.mi-darunter [data-d="' + d + '"]'), 'darunter:' + d); }
    const antw = s.querySelector('.mi-antw [data-w]:not([disabled])'); if (antw) return druck(s.querySelector('.mi-antw [data-w="' + (ART === 'gut' ? 'darunter' : 'chill') + '"]'), 'amira');
    if (s.querySelector('.mi-bau') && !s.querySelector('[data-a].an')) return druck(s.querySelector('[data-a="' + (ART === 'gut' ? 'war' : 'du') + '"]'), 'bau-a');
    if (s.querySelector('.mi-bau') && !s.querySelector('[data-b].an')) return druck(s.querySelector('[data-b="' + (ART === 'gut' ? 'traurig' : 'egal') + '"]'), 'bau-b');
    if (s.querySelector('.mi-oben') && !s.querySelector('.mi-oben .an')) return druck(s.querySelector('.mi-oben [data-o]'), 'klapp-oben');
    if (s.querySelector('.mi-unten-w') && !s.querySelector('.mi-unten-w .an')) return druck(s.querySelector('.mi-unten-w [data-u]'), 'klapp-unten');
    // ZAHL-100: Zonen, Hand, Druck-Tag, Finn
    const zz = s.querySelector('.za-zone:not([disabled])');
    if (zz) { const f = ZONEN_CHECK.find((x) => ((s.querySelector('.gz-fall p') || {}).textContent || '').includes(x.t)); return druck(s.querySelector('.za-zone[data-z="' + (ART === 'gut' ? f.z : 'rot') + '"]'), 'zone'); }
    const handW = s.querySelector('.za-hand.wahl');
    if (handW && handW.querySelectorAll('.an').length < 3) { const id = (ART === 'gut' ? ['draussen', 'reden', 'essen'] : ['musik', 'atmen', 'wasser']).find((x) => !handW.querySelector('[data-m="' + x + '"].an')); return druck(handW.querySelector('[data-m="' + id + '"]'), 'hand:' + id); }
    const ziehen = s.querySelector('[data-w="ziehen"]');
    if (ziehen) { const z = +((s.querySelector('.za-thermo b') || {}).textContent || 0); const sp = s.querySelector('[data-spiel]:not([disabled])'); if (ART === 'gut' && sp && z >= 40) return druck(sp, 'minus-spielen'); return druck(ziehen, 'ziehen'); }
    if (s.querySelector('.za-finn.waehlbar') && !s.querySelector('.za-finn.tat')) return druck(s.querySelector('.za-finn[data-f="' + (ART === 'gut' ? 'morgen' : 'sechs') + '"]'), 'finn');
    // ATEM-48: Modus, Puls tippen, Signale, Tipp, Warten bei Zeit-Übungen
    if (s.querySelector('.at-kreis-box') || (s.querySelector('.at-wuerfel') && !s.querySelector('[data-w="los"]'))) return 'warten';
    const modusB = s.querySelector('.kr-raster [data-w="echt"]:not([disabled])'); if (modusB) return druck(ART === 'gut' ? modusB : s.querySelector('.kr-raster [data-w="sami"]'), 'modus');
    const herzB = s.querySelector('[data-herz]:not([disabled])'); if (herzB) { const nachB = /nach der Bremse/.test(s.querySelector('h2')?.textContent || ''); const br = ((s.querySelector('.kr-kicker')?.textContent || '').match(/Bremse ([ABC])/) || [])[1]; const vorB = /nach Vollgas/.test(s.querySelector('h2')?.textContent || ''); const muster = nachB ? ({ A: [4], B: [4, 3], C: [5, 4] })[br] || [4] : vorB ? [5] : [4]; const n = muster[(window.__hz = (window.__hz || 0) + 1) % muster.length]; for (let q = 0; q < n; q++) herzB.click(); return 'herz'; }
    const startB = s.querySelector('[data-w="start"]'); if (startB) return druck(startB, 'puls-start');
    if (s.querySelector('.at-sig') && !s.querySelector('.at-sig .an') && s.querySelector('.at-sig [data-s]:not([disabled])')) { [...s.querySelectorAll('.at-sig [data-s]')].forEach((b, i) => { if (ART === 'gut' ? [0, 1, 2, 4].includes(i) : [0, 3].includes(i)) b.click(); }); return 'signale'; }
    const tippB = s.querySelector('.at-tipp [data-w="etwas"]'); if (tippB) return druck(tippB, 'tipp');
    // KALT-30: Wirbel, Eimer, Sinnes-Labor, Set
    const kw = s.querySelector('.kl-wahl [data-w]:not([disabled])');
    if (kw) { const reihe = ART === 'gut' ? ['wasser', 'fliesen', 'cousine'] : ['handy', 'tuer', 'chat']; const id = reihe.find((x) => s.querySelector('.kl-wahl [data-w="' + x + '"]:not([disabled])')); return druck(s.querySelector('.kl-wahl [data-w="' + id + '"]'), 'wirbel:' + id); }
    if (s.querySelector('.kr-eimer[data-eimer="schadet"]')) {
      const d = s.querySelector('.kr-stapel[data-start] .kr-ding');
      if (d) { const r = d.getBoundingClientRect(); const ev = (t) => d.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, button: 0 })); ev('pointerdown'); ev('pointerup'); s.querySelector('.kr-eimer[data-eimer="' + (ART === 'gut' ? [].concat(DINGE[+d.dataset.ding][1])[0] : 'runter') + '"]').click(); return 'eimer'; }
    }
    if (s.querySelector('.kl-platz') && !s.querySelector('.tk-knoepfe [data-w]') && !s.querySelector('.kl-urteil')) return 'warten';
    const urt = s.querySelector('.kl-urteil [data-w]:not([disabled])'); if (urt) return druck(s.querySelector('.kl-urteil [data-w="' + (ART === 'gut' ? ['beruhigt', 'beruhigt', 'wach', 'beruhigt', 'wach'][+(((s.querySelector('.kr-kicker')?.textContent || '').match(/Platz (\d)/) || [])[1] || 1) - 1] : 'nervt') + '"]'), 'urteil');
    if (s.querySelector('.kl-dinge') && s.querySelectorAll('.kl-dinge .an').length < (ART === 'gut' ? 3 : 2)) return druck(s.querySelector('.kl-dinge [data-d]:not(.an)'), 'set');
    // SCHIFF-7: Elefant, Kopf-Zirkel, Mias Nacht, Parkschein
    const ele = s.querySelector('[data-ele]:not([disabled])'); if (ele) { if ((window.__auto.ele = (window.__auto.ele || 0) + 1) <= 4) ele.click(); return 'warten'; }
    if (s.querySelector('.sc-raster .sc-z:not([disabled])')) { for (let q = 0; q < 20; q++) { const soll = (s.querySelector('.sc-naechst b') || {}).textContent; const z = s.querySelector('.sc-z[data-z="' + soll + '"]:not([disabled])'); if (!z) break; z.click(); } return 'zahlen-jagd'; }
    if (s.querySelector('.sc-bild') && !s.querySelector('.sc-bild.zu') && !s.querySelector('.sc-bild.aufloesung')) return 'warten';
    const blauB = s.querySelector('.sc-zahlen [data-b]'); if (blauB) { const n = s.querySelectorAll('.sc-bild span.b').length; return druck(s.querySelector('.sc-zahlen [data-b="' + (ART === 'gut' ? n : n + 2) + '"]') || blauB, 'blau'); }
    const platzB = s.querySelector('.sc-platz [data-w]:not([disabled])'); if (platzB) return druck(s.querySelector('.sc-platz [data-w="' + (ART === 'gut' ? 'nein' : 'ja') + '"]'), 'platz');
    const m3 = s.querySelector('.sc-wahl [data-m]'); if (m3) { const k = [...s.querySelectorAll('.sc-kette b')].pop(); const r = +k.textContent - 3; return druck(s.querySelector('.sc-wahl [data-m="' + r + '"]'), 'minus3'); }
    const na = s.querySelector('.sc-nacht [data-w]:not([disabled])'); if (na) { const reihe = ART === 'gut' ? ['rueckwaerts', 'parkschein', 'reden'] : ['handy', 'gruebeln', 'wegdruecken', 'reden']; const id = reihe.find((x) => s.querySelector('.sc-nacht [data-w="' + x + '"]:not([disabled])')); if (id) return druck(s.querySelector('.sc-nacht [data-w="' + id + '"]'), 'nacht:' + id); }
    const was = s.querySelector('[data-p="was"]'); if (was && !was.value && !window.__auto.park) { window.__auto.park = 1; if (ART === 'gut') { was.value = 'das Gespräch morgen'; was.dispatchEvent(new Event('input', { bubbles: true })); const wer = s.querySelector('[data-p="wer"]'); wer.value = 'meine Schwester'; wer.dispatchEvent(new Event('input', { bubbles: true })); s.querySelector('[data-wann]').click(); } return 'parkschein'; }
    // AMPEL-3: Zeitlupe, Gelb, wann reden, Notruf, Plan, Probe
    if (s.querySelector('.am-zeitlupe') && s.querySelector('[data-w="stopp"]')) { const i = s.querySelectorAll('.am-bild:not([hidden])').length - 1; const stopp = ART === 'gut' ? i === 1 : i === 3; return druck(s.querySelector('[data-w="' + (stopp ? 'stopp' : 'weiter') + '"]'), stopp ? 'stopp' : 'bild'); }
    const amG = s.querySelector('.am-gelb [data-w]:not([disabled])'); if (amG) return druck(s.querySelector('.am-gelb [data-w="' + (ART === 'gut' ? 'faeuste' : 'diskutieren') + '"]'), 'gelb');
    const amW = s.querySelector('.am-wann [data-w]:not([disabled])'); if (amW) return druck(s.querySelector('.am-wann [data-w="' + (ART === 'gut' ? 'nachher' : 'sofort') + '"]'), 'wann');
    const zw = s.querySelector('.am-zwahl [data-z]'); if (zw) { const z = (s.querySelector('.am-hand') || {}).dataset; const soll = z && z.zone; return druck(s.querySelector('.am-zwahl [data-z="' + (ART === 'gut' ? soll : 'gruen') + '"]') || zw, 'zone'); }
    const hand = s.querySelector('.am-hand:not([hidden])');
    if (hand && hand.querySelector('[data-k]:not([disabled])')) { const z = hand.dataset.zone; const ks = [...hand.querySelectorAll('[data-k]')]; const k = ks.find((b) => ART === 'gut' ? AMPEL_OK[b.dataset.k][z] : !AMPEL_OK[b.dataset.k][z]) || ks[0]; return druck(k, 'karte:' + k.dataset.k); }
    const amWahl = [...s.querySelectorAll('.am-wahl[data-z]')].find((w) => !w.querySelector('.an')); if (amWahl) { const schon = [...s.querySelectorAll('.am-wahl .an')].map((x) => x.dataset.s); return druck([...amWahl.querySelectorAll('[data-s]')].find((x) => !schon.includes(x.dataset.s)) || amWahl.querySelector('[data-s]'), 'plan:' + amWahl.dataset.z); }
    const pers = s.querySelector('[data-f="person"]'); if (pers && !pers.value) { pers.value = 'Herr Kuedes (SePAS)'; pers.dispatchEvent(new Event('input', { bubbles: true })); const sg = s.querySelector('[data-f="signal"]'); sg.value = 'Kiefer fest'; sg.dispatchEvent(new Event('input', { bubbles: true })); return 'person'; }
    const probe = s.querySelector('.am-probe [data-w]:not([disabled])'); if (probe) return druck(s.querySelector('.am-probe [data-w="ja"]'), 'probe');
    // FILM-1: zweiter Film, Kette, Linie
    const fg = [...s.querySelectorAll('.fi-ged [data-w]:not([disabled])')]; if (fg.length) { const b = ART === 'gut' ? fg.find((x) => x.dataset.w === 'training') || fg[0] : fg.find((x) => x.dataset.w === 'dunkel') || fg[0]; return druck(b, 'gedanke:' + b.dataset.w); }
    const fz = s.querySelector('.fi-zwei [data-w]:not(.gewaehlt)'); if (fz && !s.querySelector('.tk-knoepfe [data-w]')) return druck(fz, 'kette:' + fz.dataset.w);
    if (s.querySelector('.fi-punkt:not([disabled])')) { const nr = +(((s.querySelector('.kr-kicker')?.textContent || '').match(/(\d) von 8/) || [])[1] || 1); const p = s.querySelector('.fi-punkt.vor') ? (ART === 'gut' ? [20, 40, 10, 30, 80, 50, 90, 40][nr - 1] : 50) : (ART === 'gut' ? [80, 70, 60, 90, 70, 80, 90, 60][nr - 1] : 50); return druck(s.querySelector('.fi-punkt[data-p="' + p + '"]'), 'linie:' + p); }
    // SATZ-2: Spuren, Zählung, Umbau, Karte
    const saW = s.querySelector('.sa-wahl [data-w]:not([disabled])'); if (saW) return druck(s.querySelector('.sa-wahl [data-w="' + (ART === 'gut' ? 'zu' : 'dumm') + '"]'), 'lea-satz');
    const saS = s.querySelector('.sa-stimmt [data-w]:not([disabled])'); if (saS) return druck(s.querySelector('.sa-stimmt [data-w="' + (ART === 'gut' ? 'nein' : 'vielleicht') + '"]'), 'stimmt');
    if (s.querySelector('[data-w="wette"]') && s.querySelectorAll('.sa-s.wette').length < 3) { const id = (ART === 'gut' ? [0, 2, 9] : [4, 7, 11]).find((i) => !s.querySelector('.sa-s[data-s="' + i + '"].wette')); return druck(s.querySelector('.sa-s[data-s="' + id + '"]'), 'wette'); }
    if (s.querySelector('[data-w="einwerfen"]') && !window.__auto.geheim) { window.__auto.geheim = 1; [0, 9].forEach((i) => s.querySelector('.sa-s[data-s="' + i + '"]').click()); return 'geheim'; }
    const fr = s.querySelector('.sa-fr [data-k]:not([disabled])');
    if (fr && s.querySelectorAll('.sa-fr .gewaehlt').length < 2) { const u = UMBAU.find((x) => ((s.querySelector('.sa-alt') || {}).textContent || '').includes(x.alt)); const idx = ART === 'gut' ? u.karten.map((k, i) => (k[1] ? i : -1)).filter((i) => i >= 0) : [0, 1]; const i = idx.find((q) => !s.querySelector('.sa-fr [data-k="' + q + '"].gewaehlt')); return druck(s.querySelector('.sa-fr [data-k="' + i + '"]'), 'freundes-satz'); }
    if (s.querySelector('.sa-karten') && !s.querySelector('.sa-karten .an')) return druck(s.querySelector('.sa-karten [data-a="4"]'), 'karte-alt');
    const neuF = s.querySelector('[data-neu]'); if (neuF && !neuF.value) { neuF.value = 'Du darfst Platz brauchen.'; neuF.dispatchEvent(new Event('input', { bubbles: true })); return 'karte-neu'; }
    // BEWEIS-3: Wippe, Satz für Lio
    const bz = s.querySelector('.be-ziele [data-w]:not([disabled])');
    if (bz) { const k = LIO.find((x) => ((s.querySelector('.be-k b') || {}).textContent || '') === x.t); const soll = k.art === 'beweis' ? k.seite : 'laut'; const schonFalsch = window.__auto['bz' + k.t]; window.__auto['bz' + k.t] = 1; return druck(s.querySelector('.be-ziele [data-w="' + (ART === 'gut' || schonFalsch ? soll : 'stimmt') + '"]'), 'wippe:' + soll); }
    if (s.querySelector('.be-bau') && !s.querySelector('[data-l].an')) { const v = (window.__auto.beBau || 0); return druck(s.querySelector('[data-l="' + (ART === 'gut' || v > 0 ? 'schwer' : 'dumm') + '"]'), 'lio-links'); }
    if (s.querySelector('.be-bau') && !s.querySelector('[data-r].an')) { const v = (window.__auto.beBau = (window.__auto.beBau || 0) + 1); return druck(s.querySelector('[data-r="' + (ART === 'gut' || v > 1 ? 'rad' : 'egal') + '"]'), 'lio-rechts'); }
    // NEU-4: Mut, klein genug, Leiter, Plan
    const nm = s.querySelector('.ne-mutig [data-w]:not([disabled])'); if (nm) return druck(s.querySelector('.ne-mutig [data-w="' + (ART === 'gut' ? 'ja' : 'nein') + '"]'), 'mutig');
    if (s.querySelector('.kr-eimer[data-eimer="gross"]')) { const d = s.querySelector('.kr-stapel[data-start] .kr-ding'); if (d) { const r = d.getBoundingClientRect(); const ev = (t) => d.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, button: 0 })); ev('pointerdown'); ev('pointerup'); s.querySelector('.kr-eimer[data-eimer="' + (ART === 'gut' ? KLEIN[+d.dataset.ding][1] : 'klein') + '"]').click(); return 'klein-eimer'; } }
    const nn = s.querySelector('.ne-noch [data-w]:not([disabled])'); if (nn) return druck(s.querySelector('.ne-noch [data-w="' + (ART === 'gut' ? 'noch' : 'halt') + '"]'), 'noch');
    const nk = s.querySelector('.ne-k[data-st="0"]'); if (nk) { [...s.querySelectorAll('.ne-k[data-st="0"]')].forEach((b, i) => { for (let q = 0; q <= (ART === 'gut' ? i % 3 : 0); q++) b.click(); }); return 'mut-karten'; }
    if (s.querySelector('.ne-schritt') && !s.querySelector('.ne-schritt .an')) return druck(s.querySelector('.ne-schritt [data-s]'), 'schritt');
    const wenn = s.querySelector('.ne-plan [data-f="wenn"]'); if (wenn && !wenn.value) { wenn.value = 'Dienstag in der Pause bei Malik'; wenn.dispatchEvent(new Event('input', { bubbles: true })); return 'wenn'; }
    // BLEIBT-3: Lio, Museum, Kurve, Post
    if (ART === 'gut' && s.querySelector('.bl-anders [data-k]:not([disabled])') && !s.querySelector('.bl-anders .an')) { ['neben', 'erklaert', 'woerter', 'dumm'].forEach((k) => s.querySelector('.bl-anders [data-k="' + k + '"]').click()); return 'lio'; }
    if (s.querySelector('.bl-warum [data-w]:not([disabled])')) return druck(s.querySelector('.bl-warum [data-w="' + (ART === 'gut' ? 'klein' : 'nichts') + '"]'), 'warum');
    if (s.querySelector('.bl-stueck') && s.querySelectorAll('.bl-stueck.an').length < 2) { const b = [...s.querySelectorAll('.bl-stueck:not(.an)')][ART === 'gut' ? 5 : 0]; return druck(b, 'stueck'); }
    if (s.querySelector('.bl-opt [data-w]:not([disabled])')) return druck(s.querySelector('.bl-opt [data-w="0"]'), 'schild');
    if (s.querySelector('.bl-antwort [data-w]:not([disabled])')) return druck(s.querySelector('.bl-antwort [data-w="' + (ART === 'gut' ? 'erklaeren' : 'egal') + '"]'), 'fuehrung');
    if (s.querySelector('.bl-heft') && s.querySelector('[data-w="ok"][disabled]')) return druck(s.querySelector('.bl-heft[data-h="#03"]'), 'muenze');
    const blt = s.querySelector('.bl-karte.post:not(.weg) textarea'); if (blt && !window.__auto.post) { window.__auto.post = 1; blt.value = ART === 'gut' ? 'Das stimmt wirklich: Die Wort-Schere hilft beim Streiten.' : ''; return 'post'; }
    // ENDE-4: Tür, Stärken-Post, Netz, Kreis
    if (s.querySelector('.en-wahl [data-w]:not([disabled])')) { const b = ART === 'gut' ? s.querySelector('.en-wahl [data-w="bleib"]') : (s.querySelector('.en-wahl [data-w="egal"]:not([disabled])') || s.querySelector('.en-wahl [data-w]:not([disabled])')); return druck(b, 'tuer'); }
    const enz = [...s.querySelectorAll('[data-w="zurueck"]')].find((b) => /Chloé/.test(b.textContent)); if (enz) return druck(enz, 'nochmal-tuer');
    if (s.querySelector('.en-stuhl') && s.querySelector('.en-stuhl').hidden) return 'warten';
    if (s.querySelector('.en-staerken [data-s]:not([disabled])')) { const n = (s.querySelector('.en-blatt b') || {}).textContent; const p = EN.s.find((x) => x.n === n); return druck(s.querySelector('.en-staerken [data-s="' + (ART === 'gut' && p ? p.passt[0] : 'ist pünktlich') + '"]') || s.querySelector('.en-staerken [data-s]'), 'staerke'); }
    if (s.querySelector('.en-ueber [data-s]:not([disabled])')) return druck(s.querySelector('.en-ueber [data-s]'), 'ueberrascht');
    if (s.querySelector('.en-ringe') && s.querySelector('[data-w="ok"][disabled]')) { const frei = s.querySelector('.en-leute [data-n]:not(.drin):not(.an)'); const an = s.querySelector('.en-leute .an'); if (an) return druck(s.querySelector('.en-ring[data-r="' + ({ freund: 'nah', klasse: 'mitte', sepas: 'profi' })[an.dataset.n] + '"]') || s.querySelector('.en-ring[data-r="mitte"]'), 'ring'); return druck(s.querySelector('.en-leute [data-n="' + (['freund', 'klasse', 'sepas'].find((x) => !s.querySelector('.en-leute [data-n="' + x + '"].drin')) || frei.dataset.n) + '"]'), 'person'); }
    const ens = s.querySelector('.en-sinn:not([disabled])'); if (ens) return druck(ens, 'sinn');
    if (s.querySelector('.en-mitw [data-w]:not([disabled])')) return druck(s.querySelector('.en-mitw [data-w="' + (ART === 'gut' ? 'gruppe' : 'weiter') + '"]'), 'mitnehmen');
    // FUTTER-2: Tank, Treppe, Rucksack
    if (s.querySelector('.fu-zeit [data-v]:not([disabled])') && s.querySelector('[data-w="check"][disabled]')) { const soll = ART === 'gut' ? ['halb', 'leer', 'leer', 'leer'] : ['voll', 'voll', 'voll', 'voll']; s.querySelectorAll('.fu-zeit').forEach((z, i) => z.querySelector('[data-v="' + soll[i] + '"]').click()); return 'tank'; }
    if (s.querySelector('.fu-art [data-w]:not([disabled])')) return druck(s.querySelector('.fu-art [data-w="' + (ART === 'gut' ? 'nicht' : 'ja') + '"]'), 'art');
    const fub = s.querySelector('.fu-bew [data-a]:not([disabled])'); if (fub) return druck(fub, 'bewegung');
    if (s.querySelector('.fu-treppe:not([hidden])') && !s.querySelector('[data-r="nach"]')) return 'warten';   // die Bewegungs-Minute läuft (im Test 4,8 s)
    const fur = s.querySelector('[data-r="nach"]'); if (fur && !window.__auto.nach) { window.__auto.nach = 1; fur.value = 8; fur.dispatchEvent(new Event('input', { bubbles: true })); return 'akku-nach'; }
    const fus = s.querySelector('[data-w="schritt"]:not([disabled])'); if (fus) { for (let i = 0; i < 40; i++) fus.click(); return 'rennen'; }
    if (s.querySelector('.fu-buch:not([disabled])')) { const b = s.querySelector('.fu-buch:not([disabled])'); if (!b.classList.contains('an')) return druck(b, 'buch'); const l = FU.l.find((x) => x.id === b.dataset.l); return druck(s.querySelector('[data-la="' + (ART === 'gut' || window.__auto.fehl ? l.passt[0] : 'licht') + '"]'), 'lader') + ((window.__auto.fehl = 1) ? '' : ''); }
    // NACHT-8: Schlaf-Linie, Amira, Zimmer
    const nar = s.querySelector('.na-regler:not([disabled])'); if (nar) { if (/neun Stunden/.test(s.textContent) && +nar.value !== (ART === 'gut' ? 90 : 210)) { nar.value = ART === 'gut' ? 90 : 210; nar.dispatchEvent(new Event('input', { bubbles: true })); return 'regler'; } return druck(s.querySelector('[data-w="los"]'), 'hier-stehe-ich'); }
    if (s.querySelector('.na-std [data-w]:not([disabled])')) return druck(s.querySelector('.na-std [data-w="' + (ART === 'gut' ? '4' : '9') + '"]'), 'stunden');
    if (s.querySelector('.na-recht [data-w]:not([disabled])')) { const t = ((s.querySelector('.na-amira p') || {}).textContent || ''); const a = NA.a.find((x) => x.t === t); return druck(s.querySelector('.na-recht [data-w="' + ((ART === 'gut') === !!(a && a.recht) ? 'ja' : 'nein') + '"]'), 'amira'); }
    if (/Ermitteln/.test(s.textContent) && s.querySelector('.na-ding:not([disabled])')) return druck(s.querySelector('.na-ding[data-d="' + (ART === 'gut' ? 'handy' : 'chips') + '"]'), 'ermitteln');
    if (s.querySelector('[data-zug]')) return druck(s.querySelector('[data-zug]'), 'zug');
    if (/Umbau/.test(s.textContent) && s.querySelector('.na-ding:not([disabled])') && s.querySelector('[data-w="nacht"][disabled]')) { const n = s.querySelectorAll('.na-ding.umgebaut').length; const plan = ART === 'gut' ? ['handy', 'tv', 'energy'] : ['chips', 'kopfhoerer', 'buch']; return druck(s.querySelector('.na-ding[data-d="' + plan[n] + '"]'), 'ding'); }
    const nan = s.querySelector('[data-w="nacht"]:not([disabled])'); if (nan) return druck(nan, 'nacht');
    if (s.querySelector('.na-sim') && !s.querySelector('.tk-knoepfe [data-w]')) return 'warten';
    const nno = s.querySelector('.tk-knoepfe [data-w="nochmal"]'); if (nno) return druck(ART === 'gut' ? nno : s.querySelector('.tk-knoepfe [data-w="ok"]'), 'nochmal-umbauen');
    // FAKE-3: Daumen, Spuren, Schlagzeilen, Fake-Fabrik
    if (s.querySelector('.fk-daumen [data-w]:not([disabled])')) { if (ART === 'gut') return druck(s.querySelector('.fk-daumen [data-w="bremsen"]'), 'bremsen'); return druck(s.querySelector('.fk-daumen [data-w="teilen"]'), 'teilen'); }
    const fks = s.querySelector('.fk-spur:not(.offen)'); if (fks) return druck(fks, 'spur');
    if (s.querySelector('.fk-u [data-w]:not([disabled])')) return druck(s.querySelector('.fk-u [data-w="' + (ART === 'gut' ? 'fake' : 'echt') + '"]'), 'urteil');
    if (s.querySelector('.fk-wz [data-w]:not([disabled])')) { const t = ((s.querySelector('.fk-zeile p') || {}).textContent || ''); const z = FK.z.find((x) => x[0] === t); return druck(s.querySelector('.fk-wz [data-w="' + ((ART === 'gut') === !!(z && z[1]) ? 'ja' : 'nein') + '"]'), 'schlagzeile'); }
    if (s.querySelector('.fk-finger [data-w]:not([disabled])') && !s.querySelector('.fk-sicher').hidden) return druck(s.querySelector('.fk-finger [data-w="' + (ART === 'gut' ? 3 : 3) + '"]'), 'finger');
    if (s.querySelector('.fk-thema [data-t]:not([disabled])') && !s.querySelector('.fk-thema .an')) { s.querySelector('.fk-thema [data-t="bus"]').click(); s.querySelector('.fk-teile [data-b="gross"]').click(); s.querySelector('.fk-teile [data-b="teilen"]').click(); return 'fake-bauen'; }
    if (s.querySelector('.fk-zuerst [data-w]:not([disabled])')) return druck(s.querySelector('.fk-zuerst [data-w="' + (ART === 'gut' ? 'bremsen' : 'teilen') + '"]'), 'fake-zuerst');
    // ONLINE-2: Kette, Senden, Chat, Druck, Handgriffe
    const ons = s.querySelector('[data-w="senden"]:not([disabled])'); if (ons) return druck(ons, 'bild-senden');
    const onk = s.querySelector('.on-kopie:not([disabled])'); if (onk) { s.querySelectorAll('.on-kopie:not([disabled])').forEach((k) => k.click()); return 'kopien'; }
    if (s.querySelector('.on-feld') && !s.querySelector('[data-w="ok"]')) return 'warten';
    if (s.querySelector('.on-send [data-w]:not([disabled])')) { const t = ((s.querySelector('.on-karte p') || {}).textContent || ''); const k = ON.s.find((x) => x.t === t); return druck(s.querySelector('.on-send [data-w="' + (ART === 'gut' && k ? k.r : 'ich') + '"]'), 'senden-karte'); }
    if (s.querySelector('.on-chat') && /Drei Wochen|Zocken/.test(s.textContent) && !s.querySelector('.on-warn') && !s.querySelector('.on-tun')) return 'warten';
    if (ART === 'gut' && s.querySelector('.on-warn [data-k]:not([disabled])') && !s.querySelector('.on-warn .an')) { ['geschenk', 'nur', 'verstehen', 'schuld'].forEach((k) => s.querySelector('.on-warn [data-k="' + k + '"]').click()); return 'warnzeichen'; }
    if (s.querySelector('.on-od [data-w]:not([disabled])')) { const t = ((s.querySelector('.on-karte p') || {}).textContent || ''); const k = ON.t.find((x) => x[0] === t); return druck(s.querySelector('.on-od [data-w="' + (ART === 'gut' && k ? k[1] : 'okay') + '"]'), 'okay-druck'); }
    if (s.querySelector('.on-tun [data-w]:not([disabled])')) return druck(s.querySelector('.on-tun [data-w="' + (ART === 'gut' ? 'stopp' : 'ohne') + '"]'), 'jana-tun');
    if (s.querySelector('.on-wem [data-w]:not([disabled])') && !s.querySelector('.on-vertrauen').hidden) return druck(s.querySelector('.on-wem [data-w="sepas"]'), 'wem');
    if (s.querySelector('.on-handy') && s.querySelectorAll('.on-reihe .fertig').length < 4) {
      if (ART !== 'gut') { const an = s.querySelector('[data-g="antworten"]:not([disabled])'); if (an) return druck(an, 'antworten'); }
      const g = ['screenshot', 'blockieren', 'melden', 'zeigen'].find((x) => !s.querySelector('[data-r="' + x + '"].fertig'));
      if ((g === 'blockieren' || g === 'melden') && s.querySelector('.on-hmenue').hidden) return druck(s.querySelector('[data-m]'), 'menue');
      return druck(s.querySelector('[data-g="' + g + '"]'), 'griff-' + g);
    }
    // SCROLL-1: Feed, Aussagen, Ping-Turm, Wenn-dann
    if (s.querySelector('.scr-falle [data-w]')) { window.__auto.fallen = (window.__auto.fallen || 0) + 1; return druck(s.querySelector('.scr-falle [data-w="' + (ART === 'gut' || window.__auto.fallen > 2 ? 'wirklich' : 'bleiben') + '"]'), 'falle'); }
    const scw = s.querySelector('[data-w="weg"]:not([disabled])'); if (scw && s.querySelector('.scr-handy:not(.aus)')) { if (ART === 'gut' || (window.__auto.clips = (window.__auto.clips || 0) + 1) > 30) return druck(scw, 'handy-weg'); return 'warten'; }
    if (ART === 'gut' && s.querySelector('.scr-tricks [data-k]:not([disabled])') && !s.querySelector('.scr-tricks .an')) { ['auto', 'endlos', 'ping', 'serie', 'wirklich'].forEach((k) => s.querySelector('.scr-tricks [data-k="' + k + '"]').click()); return 'tricks'; }
    if (s.querySelector('.scr-sw [data-w]:not([disabled])')) { const t = ((s.querySelector('.scr-aussage p') || {}).textContent || ''); const a = SCR.a.find((x) => x.t === t); return druck(s.querySelector('.scr-sw [data-w="' + ((ART === 'gut') === !!(a && a.w) ? 'ja' : 'nein') + '"]'), 'aussage'); }
    const sst = s.querySelector('[data-w="turmstart"]'); if (sst) return druck(sst, 'turm-start');
    const scd = s.querySelector('.scr-drauf:not([hidden])'); if (scd && !s.querySelector('[data-w="ok"]')) { const p = s.querySelector('.scr-pingbox:not([hidden]) [data-p]'); if (p) return druck(p, 'ping-weg'); if (!scd.disabled) { scd.click(); scd.click(); } return 'warten'; }
    if (s.querySelector('.kr-chips[data-teil="wenn"]') && !s.querySelector('[data-teil="wenn"] .an')) { s.querySelector('[data-teil="wenn"] [data-v="22"]').click(); s.querySelector('[data-teil="dann"] [data-v="flur"]').click(); return 'wenn-dann'; }
    // BUEHNE-3: Klick, Merkmale, Klassenchat
    const bnk = s.querySelector('[data-w="klick"]:not([disabled])'); if (bnk) return druck(bnk, 'weiterleiten');
    if (s.querySelector('.bn-was [data-w]:not([disabled])')) return druck(s.querySelector('.bn-was [data-w="' + (ART === 'gut' ? 'publikum' : 'nichts') + '"]'), 'klick-was');
    if (ART === 'gut' && s.querySelector('.bn-merk [data-k]:not([disabled])') && !s.querySelector('.bn-merk .an')) { [0, 2, 3, 4].forEach((i) => s.querySelector('.bn-merk [data-k="' + i + '"]').click()); return 'merkmale'; }
    if (s.querySelector('.kr-eimer[data-eimer="mobbing"]')) { const d = s.querySelector('.kr-stapel[data-start] .kr-ding'); if (d) { const r = d.getBoundingClientRect(); const ev = (t) => d.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, button: 0 })); ev('pointerdown'); ev('pointerup'); s.querySelector('.kr-eimer[data-eimer="' + (ART === 'gut' ? BN.s[+d.dataset.ding][1] : 'spass') + '"]').click(); return 'szene-eimer'; } }
    if (s.querySelector('.bn-warum [data-w]:not([disabled])')) return druck(s.querySelector('.bn-warum [data-w="' + (ART === 'gut' ? 'anderer' : 'egal') + '"]'), 'warum');
    if (s.querySelector('.bn-hand [data-w]:not([disabled])')) return druck(s.querySelector('.bn-hand [data-w="' + (ART === 'gut' ? 'privat' : 'lach') + '"]'), 'handlung');
    if (s.querySelector('.bn-treppe [data-w]:not([disabled])')) return druck(s.querySelector('.bn-treppe [data-w="' + (ART === 'gut' ? 'hin' : 'nichts') + '"]'), 'treppe');
    // ANFANG-2: Schwarm, Ben, Linien, Nein-Karten, Einer reicht
    const ans = s.querySelector('.an-steuer [data-s]:not([disabled])'); if (ans) return druck(ans, 'schwarm');
    if (s.querySelector('.an-wer [data-w]:not([disabled])')) return druck(s.querySelector('.an-wer [data-w="' + (ART === 'gut' ? 'ich' : 'niemand') + '"]'), 'wer-lenkt');
    if (s.querySelector('.an-los [data-w="los"]')) return druck(s.querySelector('.an-los [data-w="los"]'), 'ben-los');
    if (s.querySelector('.an-ben [data-w]:not([disabled])')) { if (ART === 'gut') return druck(s.querySelector('.an-ben [data-w="nee"]'), 'ben-nein'); return 'warten'; }
    if (s.querySelector('.an-angst [data-w]:not([disabled])')) return druck(s.querySelector('.an-angst [data-w="' + (ART === 'gut' ? 'lachen' : 'erwischt') + '"]'), 'angst');
    if (s.querySelector('.an-abc') && s.querySelector('.an-abc').hidden) return 'warten';
    if (s.querySelector('.an-abc [data-w]:not([disabled])')) { const L = AN.l[/Runde 2/.test(s.textContent) ? 1 : 0]; return druck(s.querySelector('.an-abc [data-w="' + (ART === 'gut' ? 'ABC'[L.richtig] : L.npc[0]) + '"]'), 'linie'); }
    if (s.querySelector('.an-tun [data-w]:not([disabled])')) return druck(s.querySelector('.an-tun [data-w="' + (ART === 'gut' ? 'halten' : 'nach') + '"]'), 'drängel');
    const ank = s.querySelector('.an-hand:not([hidden]) .an-karte'); if (ank) return druck(ART === 'gut' ? s.querySelector('.an-hand .an-karte[data-k="nee"]') : ank, 'nein-karte');
    if (s.querySelector('.an-erst [data-w]:not([disabled])')) return druck(s.querySelector('.an-erst [data-w="' + (ART === 'gut' ? 'ich' : 'warten') + '"]'), 'einer');
    // EULE-1: Linie, Tiere, Zeitlupe
    if (s.querySelector('.eu-saetze [data-w]:not([disabled]):not([hidden])')) { const t = s.querySelector('.eu-saetze [data-w="tauschen"]:not([hidden])'); const b = ART === 'gut' ? (t || s.querySelector('.eu-saetze [data-w="fragen"]')) : s.querySelector('.eu-saetze [data-w]:not([disabled]):not([hidden])'); return druck(b, 'linie'); }
    if (s.querySelector('.eu-wahl [data-w]:not([disabled])')) { const f = s.querySelector('.eu-bild.fokus'); const soll = f ? EU.p[+f.dataset.i].tier : 'hai'; return druck(s.querySelector('.eu-wahl [data-w="' + (ART === 'gut' ? soll : 'fuchs') + '"]'), 'tier-legen'); }
    if (s.querySelector('.eu-fehlt [data-w]:not([disabled])')) return druck(s.querySelector('.eu-fehlt [data-w="' + (ART === 'gut' ? 'eule' : 'hai') + '"]'), 'tier-fehlt');
    if (/Deine Stopp-Karte/.test(s.textContent) && s.querySelector('.eu-bild') && !s.querySelector('[data-w="ok"]')) return druck(s.querySelector('.eu-bild[data-i="' + (ART === 'gut' ? 0 : 6) + '"]'), 'stopp-karte');
    if (s.querySelector('.eu-eule [data-w]:not([disabled])')) return druck(s.querySelector('.eu-eule [data-w="' + (ART === 'gut' ? 'beides' : 'sauer') + '"]'), 'eulen-satz');
    // STOPP-4: Jana, Jury, Mythen, Leiter, drei Nein, Okay
    if (ART === 'gut' && s.querySelector('.sp-anders [data-k]:not([disabled])') && !s.querySelector('.sp-anders .an')) { [0, 1, 2, 3].forEach((i) => s.querySelector('.sp-anders [data-k="' + i + '"]').click()); return 'anders'; }
    if (s.querySelector('.sp-punkte [data-w]:not([disabled])')) return druck(s.querySelector('.sp-punkte [data-w="' + (ART === 'gut' ? (/Stopp 3/.test(s.textContent) ? 5 : 1) : 3) + '"]'), 'jury');
    if (s.querySelector('.sp-unter [data-k]:not([disabled])') && !s.querySelector('.sp-unter .an')) { (ART === 'gut' ? [1, 2, 3, 4] : [0]).forEach((i) => s.querySelector('.sp-unter [data-k="' + i + '"]').click()); return 'unterschied'; }
    if (s.querySelector('.sp-mw [data-w]:not([disabled])')) { const t = ((s.querySelector('.sp-mythos p') || {}).textContent || '').replace(/[„“]/g, ''); const m = SP.m.find((x) => x.t === t); return druck(s.querySelector('.sp-mw [data-w="' + ((ART === 'gut') === !!(m && m.wahr) ? 'wahr' : 'mythos') + '"]'), 'mythos'); }
    if (s.querySelector('.kr-eimer[data-eimer="unklar"]')) { const d = s.querySelector('.kr-stapel[data-start] .kr-ding'); if (d) { const r = d.getBoundingClientRect(); const ev = (t) => d.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, button: 0 })); ev('pointerdown'); ev('pointerup'); s.querySelector('.kr-eimer[data-eimer="' + (ART === 'gut' ? SP.s[+d.dataset.ding][2] : 'klar') + '"]').click(); return 'stopp-eimer'; } }
    if (s.querySelector('.sp-bau [data-v]:not([disabled])') && !s.querySelector('.sp-bau .an')) { (ART === 'gut' ? ['gerade', 'fest', 'hoer'] : ['laecheln', 'leise', 'sorry']).forEach((v) => s.querySelector('.sp-bau [data-v="' + v + '"]').click()); return 'stopp-bauen'; }
    if (s.querySelector('.sp-nochmal [data-w]:not([disabled])')) return druck(s.querySelector('.sp-nochmal [data-w="' + (ART === 'gut' ? 'wieder' : 'ok') + '"]'), 'nochmal-nein');
    if (s.querySelector('.sp-hoeren [data-w]:not([disabled])')) return druck(s.querySelector('.sp-hoeren [data-w="' + (ART === 'gut' ? 'okay' : 'warum') + '"]'), 'okay');
    // GRENZE-3: Chloé, Abstand, Grenz-Skala
    const inn = s.querySelector('[data-w="innen"]'); if (inn) return druck(inn, 'innen');
    if (s.querySelector('.gr-darf [data-w]:not([disabled])')) return druck(s.querySelector('.gr-darf [data-w="' + (ART === 'gut' ? 'ja' : 'nein') + '"]'), 'darf');
    if (ART === 'gut' && s.querySelector('.gr-zeichen [data-k]:not([disabled])') && !s.querySelector('.gr-zeichen .an')) { [0, 1, 2, 3].forEach((i) => s.querySelector('.gr-zeichen [data-k="' + i + '"]').click()); return 'zeichen'; }
    if (ART === 'gut' && s.querySelector('.gr-selbst [data-k]:not([disabled])') && !s.querySelector('.gr-selbst .an')) { [0, 1, 2].forEach((i) => s.querySelector('.gr-selbst [data-k="' + i + '"]').click()); return 'selbst'; }
    if (s.querySelector('.gr-koerper') && !s.querySelector('.gr-z.an') && ART === 'gut') { s.querySelector('.gr-z[data-z="bauch"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'signal'; }
    const gst = s.querySelector('.gr-cm') && s.querySelector('[data-w="stopp"]:not([disabled])'); if (gst) { const m = parseFloat(((s.querySelector('.gr-cm') || {}).textContent || '0').replace(',', '.')); const ziel = /Fremder/.test(s.textContent) ? 1.3 : /Klasse/.test(s.textContent) ? 0.8 : 0.3; if (m > ziel) return 'warten'; return druck(gst, 'stopp'); }
    if (s.querySelector('.gr-finger [data-w]:not([disabled])')) return druck(s.querySelector('.gr-finger [data-w="' + (ART === 'gut' ? 4 : 0) + '"]'), 'skala');
    if (s.querySelector('.gr-recht [data-w]:not([disabled])')) return druck(s.querySelector('.gr-recht [data-w="' + (ART === 'gut' ? 'beide' : 'junge') + '"]'), 'recht');
    if (s.querySelector('.gr-satz [data-w]:not([disabled])')) return druck(s.querySelector('.gr-satz [data-w="' + (ART === 'gut' ? 'okay' : 'machen') + '"]'), 'satz-karte');
    // ICH-2: Treffer, Ich-Falle, Wort-Schere, Yusuf
    const fi = s.querySelector('.ich-finger [data-w]:not([disabled])'); if (fi) return druck(s.querySelector('.ich-finger [data-w="' + (/Satz 1/.test(s.textContent) ? 4 : 1) + '"]'), 'finger');
    if (s.querySelector('.ich-kreis [data-k]:not([disabled])') && !s.querySelector('.ich-kreis .an') && ART === 'gut') { s.querySelector('.ich-kreis [data-k="0"]').click(); s.querySelector('.ich-kreis [data-k="2"]').click(); return 'kreis'; }
    if (s.querySelector('.ich-gift [data-w]:not([disabled])')) { const t = ((s.querySelector('.ich-satz p') || {}).textContent || '').replace(/[„“]/g, ''); const f = ICH.f.find((x) => x.t === t); return druck(s.querySelector('.ich-gift [data-w="' + (ART === 'gut' && f && f.gift ? 'ja' : 'nein') + '"]'), 'falle'); }
    if (s.querySelector('.ich-streifen:not(.ganz) .ich-w:not([disabled])')) {
      const ws = [...s.querySelectorAll('.ich-streifen .ich-w')]; const st = ICH.st.find((x) => x.w.map((q) => q[0]).join(' ') === ws.map((b) => b.textContent).join(' '));
      if (ART === 'gut' && st) { const b = ws.find((b, i) => st.w[i][1] === 'g' && !b.classList.contains('weg')); if (b) return druck(b, 'schneiden'); }
      else if (!s.querySelector('.ich-w.weg')) return druck(ws[0], 'schneiden-falsch');
    }
    if (s.querySelector('.ich-wunsch [data-w]:not([disabled])')) { const ws = [...s.querySelectorAll('.ich-streifen .ich-w')]; const st = ICH.st.find((x) => x.w.map((q) => q[0]).join(' ') === ws.map((b) => b.textContent).join(' ')); const i = st ? st.wunsch.findIndex((x) => x[1] === (ART === 'gut' ? 'r' : 'g')) : 0; return druck(s.querySelector('.ich-wunsch [data-w="' + i + '"]'), 'wunsch'); }
    if (s.querySelector('.ich-erst [data-w]:not([disabled])')) return druck(s.querySelector('.ich-erst [data-w="' + (ART === 'gut' ? 'lehrer' : 'yusuf') + '"]'), 'erstes-gift');
    if (s.querySelector('.ich-streifen.ganz') && !s.querySelector('[data-w="ok"]')) return 'warten';
    if (s.querySelector('.ich-bau [data-b]:not([disabled])') && !s.querySelector('.ich-bau .an')) { (ART === 'gut' ? ['bus', 'sorry'] : ['nichts', 'allen']).forEach((b) => s.querySelector('.ich-bau [data-b="' + b + '"]').click()); return 'bausteine'; }
    const sag = s.querySelector('[data-w="sagen"]:not([disabled])'); if (sag) return druck(sag, 'sagen');
    const nochm = s.querySelector('[data-w="nochmal"]:not([disabled])'); if (nochm && !s.querySelector('[data-w="weiter"]:not([disabled])')) return druck(nochm, 'nochmal');
    if (s.querySelector('.ich-lneu [data-w]:not([disabled])')) return druck(s.querySelector('.ich-lneu [data-w="' + (ART === 'gut' ? 'r' : 'g') + '"]'), 'lehrer-satz');
    // KOERPER-1: Tom, Kanäle, Rücken an Rücken
    if (s.querySelector('.ko-passt [data-w]:not([disabled])')) { const t = (s.querySelector('.gz-fall p') || {}).textContent || ''; const m = KO.m.find((x) => x.t === t); return druck(s.querySelector('.ko-passt [data-w="' + (ART === 'gut' && m && !m.passt ? 'nein' : 'ja') + '"]'), 'tom'); }
    if (s.querySelector('.ko-nichts [data-w]:not([disabled])')) return druck(s.querySelector('.ko-nichts [data-w="' + (ART === 'gut' ? 'nein' : 'ja') + '"]'), 'aus-dem-nichts');
    if (s.querySelector('.ko-bed [data-w]:not([disabled])')) { const t = ((s.querySelector('.ko-bubble') || {}).textContent || '').replace(/[„“]/g, ''); const r = KO.r.find((x) => x.t === t); return druck(s.querySelector('.ko-bed [data-w="' + (ART === 'gut' && r ? (r.kanal === 1 ? 'weiss' : r.echt) : 'freundlich') + '"]'), 'kanal'); }
    if (s.querySelector('.ko-feld:not([disabled])')) {
      const zwei = /Durchgang 2/.test(s.textContent);
      const q = s.querySelector('[data-q]:not([disabled])'); if (zwei && ART === 'gut' && q) return druck(q, 'nachfragen');
      const fb = s.querySelector('[data-w="fertig"]'); if (fb && !fb.disabled) return druck(fb, 'vergleichen');
      const formen = ['kreis', 'dreieck', 'viereck', 'stern', 'linie'], ziel = zwei && ART === 'gut' ? formen.map((f) => KO.b[1].teile[f]) : [0, 6, 13, 2, 8];
      formen.forEach((f, i) => { s.querySelector('[data-form="' + f + '"]').click(); s.querySelector('.ko-feld[data-z="' + ziel[i] + '"]').click(); });
      return 'formen-legen';
    }
    // Quiz: gut = richtige Antwort, schlecht = erste
    const qa = [...s.querySelectorAll('.qz-a:not([disabled])')];
    if (qa.length) { const b = ART === 'gut' ? (qa.find((x) => x.hasAttribute('data-r')) || qa[0]) : qa[0]; return druck(b, 'quiz'); }
    // LEISE-4: Ideen-Runde (laut: in Lücken „Ich!“), still: drei Ideen tippen, Moderation
    const idIch = s.querySelector('[data-ich].id-ich:not([disabled])');
    if (idIch) { if ((window.__auto.idZeit || 0) < performance.now() - 900) { window.__auto.idZeit = performance.now(); idIch.click(); return 'id-ich'; } return 'warten'; }
    const idFeld = s.querySelector('.id-feld');
    if (idFeld) { const n = s.querySelectorAll('.id-meine .kr-chip').length; if (n < (ART === 'gut' ? 3 : 1)) { idFeld.value = ['Flieger', 'Kranich', 'Konfetti'][n]; s.querySelector('[data-plus]').click(); return 'idee'; } const f = s.querySelector('[data-w="fertig"]'); if (f) return druck(f, 'id-fertig'); }
    const ldAkt = s.querySelector('.ld-akt [data-w]');
    if (ldAkt) { window.__auto.ld = (window.__auto.ld || 0) + 1; const plan = ART === 'gut' ? ['still', 'amira', 'abstimmen'] : ['stopp', 'stopp', 'stopp', 'amira', 'abstimmen']; const w = plan[Math.min(window.__auto.ld - 1, plan.length - 1)]; return druck(s.querySelector('.ld-akt [data-w="' + w + '"]'), 'leiten:' + w); }
    // Handy-Antworten (Kette)
    if (k('.kt-handy')) { const o = [...s.querySelectorAll('.kr-raster .kr-wahl:not([disabled])')]; if (o.length) return druck(o[ART === 'gut' ? 0 : o.length - 1], 'kette'); }
    // Übersicht
    if (k('.tk-runden')) {
      const runden = [...s.querySelectorAll('.tk-runden .kr-wahl')];
      const naechste = runden.find((b) => !b.classList.contains('zu') && !/⭐|☆|✓/.test((b.querySelector('.preis') || {}).textContent || ''));
      if (naechste) return druck(naechste, 'runde:' + naechste.dataset.w);
      return 'uebersicht-fertig';
    }
    // Pläne
    if (k('.tk-plan')) {
      const plaene = [...s.querySelectorAll('.tk-plan')];
      const wunsch = ART === 'gut' ? [['gereizt', 'essen'], ['allein', 'schreiben']] : [['langweilig', 'fussball2'], ['egal', 'lied']];
      for (const [i, p] of plaene.entries()) {
        const [sig, ts] = wunsch[i];
        const a = p.querySelector('[data-ps="' + sig + '"]'); if (a && !a.classList.contains('an')) return druck(a, 'plan-signal');
        const b = p.querySelector('[data-pt="' + ts + '"]'); if (b && !b.classList.contains('an')) return druck(b, 'plan-tankstelle');
      }
      const w = knopf('weiter'); if (w) return druck(w, 'plaene-fertig');
    }
    // Mein Tag
    const zeiten = [...s.querySelectorAll('[data-zeit]')];
    if (zeiten.length) {
      const lage = ART === 'gut' ? ['gereizt', 'stress', 'allein', 'ok', 'muede'] : ['langweilig', 'langweilig', 'bestimmt', 'ok', 'langweilig'];
      for (const [i, z] of zeiten.entries()) if (!z.querySelector('.kr-chip.an')) return druck(z.querySelector('[data-l="' + lage[i] + '"]'), 'tag');
      const t = knopf('test'); if (t) return druck(t, 'testlauf');
    }
    // Tank-Check: Regler, Chips, Sortieren, Felder
    if (k('.tk-regler')) {
      const r = [...s.querySelectorAll('.tk-r')].find((x) => !x.querySelector('button.an'));
      if (r) { const v = ART === 'gut' ? 4 : 1; return druck(r.querySelector('[data-rv="' + v + '"]'), 'regler'); }
    }
    const gruppen = [...s.querySelectorAll('[data-gruppe]')].filter((g) => !g.dataset.gruppe.endsWith('_nein') && !g.dataset.feldnein && !g.querySelector('button.an'));
    if (gruppen.length && !window.__auto.gesehen[gruppen[0].dataset.gruppe]) {
      const g = gruppen[0]; window.__auto.gesehen[g.dataset.gruppe] = 1;
      const opts = [...g.querySelectorAll('button:not(.nein)')];
      if (ART === 'gut' && /^min_/.test(g.dataset.gruppe) && opts.length > 2) return druck(opts[1 + (g.dataset.gruppe.length % (opts.length - 1))], 'chip:' + g.dataset.gruppe);
      return druck(ART === 'gut' ? opts[0] : opts[opts.length - 1], 'chip:' + g.dataset.gruppe);
    }
    const lose = s.querySelector('.kr-stapel[data-start] .kr-ding');
    if (lose && (window.__auto.sortiert || 0) < 7) {
      window.__auto.sortiert = (window.__auto.sortiert || 0) + 1;
      const r = lose.getBoundingClientRect(); const ev = (t) => lose.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, button: 0 }));
      ev('pointerdown'); ev('pointerup');
      const eimer = s.querySelectorAll('.kr-eimer')[window.__auto.sortiert % 3]; eimer.click(); return 'sortiert';
    }
    const felder = [...s.querySelectorAll('textarea.kr-feld:not([disabled])')].filter((t) => !t.value && !window.__auto.gesehen['f' + t.dataset.feld]);
    if (felder.length) { const t = felder[0]; window.__auto.gesehen['f' + t.dataset.feld] = 1; const BSP = { wann: 'Vor dem Test im Flur – dann atme ich 4 ein, 8 aus.', dagegen: 'Gestern hat mir Lea im Bus einen Platz frei gehalten.', karte: 'Darauf bin ich stolz: Ich bin jeden Tag gekommen. Vergiss nicht: Fragen ist okay.', moment: 'Als im Bus alle über etwas gelacht haben.', zweiter: 'Vielleicht hatte Ben einfach keinen Akku mehr.', fragen: 'Ben selbst – oder Lea.', gut: 'Zuhören und gute Ideen haben.', amira: 'Amira sagt: „Ich brauche kurz Zeit, dann sage ich meine Idee.“', vertrauenNicht: 'Dass man sich an Abmachungen hält.', aufgeregt: 'Die Hausaufgaben-Kontrolle', wasGemacht: 'Ich habe danach nichts mehr erzählt.', nie: 'Geduld', keiner: 'Ich kann gut zuhören, wenn jemand traurig ist.', fakeehrlich: 'Scrollen im Bett.', fehlen: 'Das Abschalten nach der Schule.', trotzdem: 'Das Handy um 22 Uhr weglegen.', heute: 'Heute bin ich müde, aber okay.', gelb: 'Ich werde still und schaue nur noch aufs Handy.', plus: 'Wenn alle gleichzeitig reden', minus: 'Kopfhörer und zehn Minuten Ruhe', rot: 'Was ich am Wochenende mache.', unterwasser: 'Dass ich vor Tests schlecht schlafe.', ernstrolle: 'Mein Trainer' }; const ph = (t.placeholder || '').split('·')[0]; const nachBsp = ph.includes('Beispiel:') ? ph.split('Beispiel:')[1].split(' Oder:')[0].replace(/[„“]/g, '').trim() : ''; t.value = (t.dataset.feld === 'satz' && /September/.test(ph)) ? 'Im September habe ich kaum geredet. Heute sage ich im Kreis meine Meinung.' : (BSP[t.dataset.feld] || (/_eigen$/.test(t.dataset.feld) ? 'Ich werde ganz still.' : nachBsp && !nachBsp.includes('…') ? nachBsp : 'Das probiere ich diese Woche aus.')); t.dispatchEvent(new Event('input', { bubbles: true })); return 'feld'; }
    // Tanken / Konflikt
    const karten = [...s.querySelectorAll('.tk-tag .kr-raster .kr-wahl')].filter(frei);
    if (karten.length && k('.tk-tag')) {
      const ruhig = karten.find((b) => b.dataset.w === 'ruhig'), laut = karten.find((b) => b.dataset.w === 'laut');
      if (laut) {   // Konflikt
        if (ART === 'schlecht') return druck(laut, 'laut');
        if (ruhig) return druck(ruhig, 'ruhig');
        const st = signalTank();
        const t = karten.find((b) => b.dataset.w === 't:' + st) || karten.find((b) => b.dataset.w === 'tanken') || karten.find((b) => b.dataset.w && b.dataset.w.startsWith('t:')) || karten.find((b) => b.dataset.w === 'weg');
        if (t) return druck(t, 'erst-tanken:' + t.dataset.w);
      } else {
        const st = signalTank();
        const passend = (b) => ART === 'gut' ? ECHT.includes(b.dataset.id) && (!st || ZIEL[b.dataset.id] === st || !s.querySelector('.tk-tank.versteckt')) : FAKE.includes(b.dataset.id);
        const sch = s.querySelector('.tk-rueck .kr-hinweis');
        const gewaehlt = s.querySelectorAll('.kr-wahl.gewaehlt').length;
        const b = karten.find(passend) || (ART === 'schlecht' ? karten.find((x) => !ECHT.includes(x.dataset.id)) : null) || (!knopf('weiter') ? karten[0] : null);
        if (b && gewaehlt < 2) return druck(b, 'karte:' + b.dataset.id);
        void sch;
      }
    }
    for (const w of ['ok', 'los', 'weiter', 'fertig', 'check']) { const b = knopf(w); if (b) return druck(b, w); }
    const irgend = s.querySelector('.kr-knoepfe [data-w]:not([disabled])'); if (irgend) return druck(irgend, 'knopf:' + irgend.dataset.w);
    return 'nichts';
  }, { ART, ECHT, FAKE, ZIEL, GEF, SZENEN, KEHR, MARKT, MOMENTE, LEITERN, REGLER, WER, NOAH, WETTE, KARTEN, LAEUFE, WUTKARTEN, ZONEN_CHECK, DINGE, AMPEL_OK, UMBAU, LIO, KLEIN, KO: { m: KO_M, r: KO_R, b: KO_B }, ICH: { f: ICH_F, st: ICH_S }, SP: { m: SP_M, s: SP_S }, EU: { p: EU_P }, AN: { l: AN_L }, BN: { s: BN_S }, SCR: { a: SCR_A }, ON: { s: ON_S, t: ON_T }, FK: { z: FK_Z }, NA: { a: NA_A }, FU: { l: FU_L }, EN: { s: EN_S } });
}

const protokoll = [];
const gesehen = new Set();
const merkeBild = async (n) => { if (!gesehen.has(n)) { gesehen.add(n); await page.waitForTimeout(900); await bild(n); } };
for (let i = 0; i < 2500; i++) {
  const sicht = await L(() => {
    const s = document.querySelector('.kr-buehne .kr-seite'); if (!s) return '';
    if (s.querySelector('.tk-kalt')) return 'kalt';
    if (s.querySelector('.tk-zeitleiste .ursache')) return 'spulen-geloest';
    if (s.querySelector('.tk-rechnung')) return 'rechnung';
    if (s.querySelector('.tk-tank.versteckt')) return 'versteckt';
    if (s.querySelector('.kr-wahl.zu[data-w="ruhig"]')) return 'gesperrt';
    if (s.querySelector('.tk-tanks:not(.zwei)')) return 'sechs';
    if (s.querySelector('.tk-test')) return 'testlauf';
    if (s.querySelector('.tk-regler')) return 'tankcheck';
    if (s.querySelector('.bl-anders .richtig') && s.querySelector('.kr-fakt')) return 'lio';
    if (s.querySelectorAll('.bl-stueck.an').length === 2) return 'museum-stuecke';
    if (s.querySelector('.bl-fuehrung .kt-blase.ich')) return 'fuehrung';
    if (s.querySelector('.bl-svg polyline')) return 'jahreskurve';
    if (s.querySelector('.en-tuer') && s.querySelector('.en-kloss')) return 'chloe-tuer';
    if (s.querySelector('.en-meins')) return 'staerken-post';
    if (s.querySelectorAll('.en-ring span').length >= 3) return 'mein-netz';
    if (s.querySelector('.en-ende')) return 'letzter-kreis';
    if (s.querySelector('.fu-zeit .richtig') && s.querySelector('.kr-fakt')) return 'yusufs-tank';
    if (s.querySelector('.fu-figur') && /🙌/.test(s.querySelector('.fu-figur').textContent)) return 'treppe';
    if (s.querySelectorAll('.fu-buch.raus').length >= 3) return 'lader';
    if (s.querySelector('.fu-bahn') && s.querySelector('.fu-vgl')) return 'rucksack-rennen';
    if (s.querySelector('.na-npc span.du') && /neun Stunden/.test(s.textContent)) return 'schlaf-linie';
    if (s.querySelector('.na-amira') && s.querySelector('.kr-fakt')) return 'innere-uhr';
    if (s.querySelector('.na-akku') && /Akku/.test((s.querySelector('.tk-rueck .kr-hinweis') || {}).textContent || '')) return 'nacht-akku';
    if (s.querySelectorAll('.fk-spur.offen').length === 3 && s.querySelector('.fk-u .richtig')) return 'drei-spuren';
    if (s.querySelector('.fk-finger .gewaehlt')) return 'schlagzeile';
    if (s.querySelector('.fk-npc')) return 'fake-fabrik';
    if (s.querySelector('.on-kopie.versteckt') && s.querySelector('.tk-rueck .kr-hinweis')) return 'versteck-kette';
    if (s.querySelector('.on-warn .richtig')) return 'janas-chat';
    if (s.querySelectorAll('.on-reihe .fertig').length === 4) return 'handgriffe';
    if (s.querySelector('.scr-falle')) return 'app-falle';
    if (s.querySelector('.scr-tricks .richtig')) return 'tricks';
    if (s.querySelector('.scr-vgl')) return 'ping-turm';
    if (s.querySelector('.scr-plankarte') && !s.querySelector('[data-w="ok"][disabled]')) return 'wenn-dann';
    if (s.querySelector('.bn-gruppe.neu') && s.querySelector('.bn-was .richtig')) return 'noahs-klick';
    if (s.querySelector('.kr-eimer[data-eimer="mobbing"] .kr-ding.richtig')) return 'mobbing-sortiert';
    if (s.querySelector('.bn-aufgedeckt')) return 'klassenchat';
    if (s.querySelector('.bn-treppe .richtig')) return 'treppe';
    if (s.querySelector('.an-raum') && s.querySelector('.an-wer .richtig')) return 'schwarm';
    if (s.querySelector('.an-stimme.du') && s.querySelector('.kr-fakt')) return 'linien-test';
    if (s.querySelector('.an-draengel') && s.querySelector('.an-tisch .an-gelegt.du')) return 'nein-karten';
    if (s.querySelector('.an-einer .an-gelegt.du')) return 'einer-reicht';
    if (s.querySelector('.eu-feld.getauscht')) return 'linie';
    if (s.querySelector('.eu-tiere')) return 'fuenf-tiere';
    if (s.querySelector('.eu-mix')) return 'tier-mix';
    if (s.querySelector('.eu-fehlt .richtig')) return 'eule-fehlt';
    if (s.querySelector('.eu-neu')) return 'neues-ende';
    if (s.querySelector('.sp-anders .richtig')) return 'jana';
    if (s.querySelector('.sp-npc') && /Stopp 3/.test(s.textContent)) return 'jury';
    if (s.querySelector('.sp-balken')) return 'jury-auswertung';
    if (s.querySelectorAll('.sp-antwort .kt-blase').length >= 2 && s.querySelector('.tk-rueck .kr-hinweis')) return 'drei-nein';
    if (s.querySelector('.sp-hoeren .richtig')) return 'okay';
    if (s.querySelector('.gr-innen:not([hidden])') && s.querySelector('.tk-rueck .kr-hinweis')) return 'chloe';
    if (s.querySelector('.gr-z.an')) return 'signal';
    if (s.querySelector('.gr-bahn') && s.querySelector('.tk-rueck .kr-hinweis')) return 'abstand';
    if (s.querySelector('.gr-vgl')) return 'abstand-vergleich';
    if (s.querySelector('.gr-stapel.versch')) return 'grenz-skala';
    if (s.querySelector('.gr-satz .richtig')) return 'ist-das-okay';
    if (s.querySelector('.ich-npc')) return 'treffer';
    if (s.querySelector('.ich-kreis .richtig')) return 'getroffen';
    if (s.querySelector('.ich-neu')) return 'schere';
    if (s.querySelector('.ich-dose')) return 'giftdose';
    if (s.querySelectorAll('.ich-yneu .kt-blase').length >= 2) return 'yusuf';
    if (s.querySelector('.ko-tom') && s.querySelector('.tk-rueck .kr-hinweis')) return 'tom';
    if (s.querySelector('.ko-muenzen')) return 'muenzen';
    if (s.querySelector('.ko-auswertung')) return 'auswertung';
    if (s.querySelector('.ko-feld.soll')) return 'ruecken-ohne';
    if (s.querySelector('.ko-feld.richtig') && s.querySelector('.ko-z b')) return 'ruecken-mit';
    if (s.querySelector('.kr-eimer')) return 'sortieren';
    if (document.querySelector('.kr-einmal')) return 'erklaerung';
    if (s.querySelector('.kr-blatt img')) return 'blatt';
    if (s.querySelector('.kt-netz')) return 'kette';
    if (s.querySelector('.gz-fall .tk-rueck, .tk-rueck .kr-hinweis') && s.querySelector('.gz-fall')) return 'grauzone';
    if (s.querySelector('.st-druck')) return 'stuhl';
    if (s.querySelector('.kt-handy .kt-blase.ich')) return 'handy';
    if (s.querySelector('.sn-zahl')) return 'sinne';
    if (s.querySelector('.bs-wahl.gruen')) return 'gruppenampel';
    if (s.querySelectorAll('.eb-s.auf').length >= 2) return 'eisberg';
    if (s.querySelector('.lo-streich')) return 'bank';
    if (s.querySelector('.az-dunkel .kr-hinweis')) return 'augenzu';
    if (s.querySelector('.z20-p.spricht')) return 'zaehlen';
    if (s.querySelector('.tm-logo')) return 'teamlogo';
    if (s.querySelector('.qz-a.richtig')) return 'quiz';
    if (s.querySelector('.id-gedanken .id-b')) return 'ideen';
    if (s.querySelector('.id-balken')) return 'balken';
    if (s.querySelector('.ld-tisch') && s.querySelector('.kt-tom')) return 'leiten';
    if (s.querySelectorAll('.stu-buehne .stu-sitz.gesehen').length >= 4) return 'pult';
    if (s.querySelector('.stu-sitz.richtig') && s.querySelector('.qz-uhr')) return 'wer-faehrt';
    if (s.querySelector('.stu-sitz.sieger')) return 'wette';
    if (s.querySelector('.stu-profil')) return 'muenzen';
    if (s.querySelector('.stu-deckel .stu-sitz.richtig, .stu-deckel .stu-sitz.auch')) return 'noah';
    if (s.querySelector('.fi-chat') && s.querySelector('.tk-rueck .kr-hinweis.schlecht') && s.querySelectorAll('.fi-chat .kt-blase').length >= 7) return 'film1';
    if (s.querySelector('.fi-chat') && s.querySelector('.kr-fakt')) return 'film2';
    if (s.querySelector('.fi-glied.gef.anders')) return 'kette';
    if (s.querySelector('.fi-punkt.nach')) return 'linie';
    if (s.querySelector('.fi-bars')) return 'linie-auswertung';
    if (s.querySelector('.ne-stempel')) return 'mia';
    if (s.querySelector('.ne-leiter')) return 'mut-leiter';
    if (s.querySelector('.be-wippe') && s.querySelector('.kr-fakt')) return 'wippe';
    if (s.querySelector('.be-satz .kt-blase') && s.querySelector('.tk-rueck .kr-hinweis')) return 'satz-lio';
    if (s.querySelector('.sa-stimmt .gewaehlt')) return 'lea';
    if (s.querySelector('.sa-s.top')) return 'zaehlung';
    if (s.querySelector('.sa-daumen')) return 'freundes-saetze';
    if (s.querySelector('.sa-karte.geklebt')) return 'karte';
    if (s.querySelector('.am-wann .richtig, .am-wann .falsch')) return 'finn-zeitlupe';
    if (s.querySelector('.am-karte.richtig, .am-karte.falsch')) return 'notruf';
    if (s.querySelector('.am-plan')) return 'ampelplan';
    if (s.querySelector('.sc-ele-knopf') && s.querySelector('.kr-fakt')) return 'elefant';
    if (s.querySelector('.sc-bild.aufloesung')) return 'blau-jagd';
    if (s.querySelector('.sc-nacht .falle, .sc-nacht .gewaehlt') && s.querySelector('[data-w="ok"]')) return 'mias-nacht';
    if (s.querySelector('.sc-ticket')) return 'parkschein';
    if (s.querySelectorAll('.kl-wahl .gewaehlt').length >= 3) return 'wirbel';
    if (s.querySelector('.kr-ding.richtig')) return 'eimer';
    if (s.querySelector('.kl-urteil')) return 'sinne-labor';
    if (s.querySelectorAll('.kl-drin span').length >= 2) return 'set';
    if (s.querySelector('.at-kreis.b.aus')) return 'atemkreis';
    if (s.querySelector('.at-vergleich')) return 'sami';
    if (s.querySelector('.at-balken')) return 'labor';
    if (s.querySelector('.za-zone.richtig')) return 'zonen';
    if (s.querySelector('.za-alarm')) return 'rot';
    if (s.querySelector('.za-hand [data-spiel].gespielt')) return 'minus-karte';
    if (s.querySelector('.za-finn.tat')) return 'finn';
    if (s.querySelector('.mi-torten') && s.querySelector('.kr-fakt')) return 'torte';
    if (s.querySelector('.mi-karte.gedreht') && s.querySelector('.mi-gelegt')) return 'wutkarte';
    if (s.querySelector('.mi-antw .gewaehlt')) return 'amira';
    if (s.querySelector('.mi-oben .an') && s.querySelector('.mi-unten-w .an')) return 'klappkarte';
    if (s.querySelector('.al-vergleich svg')) return 'koerperkarte';
    if (s.querySelectorAll('.al-funde li.ja').length >= 3) return 'scanner';
    if (s.querySelector('.al-stufe.erst')) return 'erstes-signal';
    if (s.querySelector('.wo-vergleich')) return 'uebersetzt';
    if (s.querySelector('.wo-tag')) return 'lios-tag';
    if (s.querySelectorAll('.wo-sprosse.neu').length >= 7) return 'leiter';
    if (s.querySelector('.wo-stufe.bereich')) return 'regler';
    if (s.querySelector('.stk-stempel.voll')) return 'akte';
    if (s.querySelectorAll('.stk-paare .richtig').length >= 6) return 'paare';
    if (s.querySelector('.stk-person') && s.querySelector('.tk-rueck .kt-blase') && s.querySelector('[data-w="ok"]')) return 'markt';
    if (s.querySelector('.stk-geschenk')) return 'geschenk';
    if (s.querySelector('.bm-cv') && (window.__auto || {}).bm >= 3) return 'baum';
    return '';
  });
  if (sicht) await merkeBild(sicht);
  if (sicht === 'blatt') break;
  const a = await aktion();
  protokoll.push(a); if (protokoll.length % 20 === 0) writeFileSync(join(SHOTS, 'kurs-' + CODE + '-' + ART + '-protokoll.txt'), protokoll.join('\n'));
  if (a === 'uebersicht-fertig') { const c = await page.$('.tk-check-karte:not(.zu)'); if (c) { await c.click(); protokoll.push('check-start'); } else break; }
  if (a === 'warten') { await page.waitForTimeout(60); continue; }
  if (a === 'nichts' || a === 'leer') { await page.waitForTimeout(400); if (protokoll.slice(-6).every((x) => x === 'nichts' || x === 'leer')) break; }
  await page.waitForTimeout(a === 'halten' ? 1800 : a.startsWith('spulen') ? 350 : 160);
}
writeFileSync(join(SHOTS, 'kurs-' + CODE + '-' + ART + '-protokoll.txt'), protokoll.join('\n'));
const stand = await L((c) => JSON.parse(JSON.stringify(LYCEE.zustand.merke.km.spiele[c] || {})), CODE);
if (CODE === 'TANK-6') check('Alle vier Runden gespielt', ['mo', 'di', 'mi', 'tag'].every((r) => stand.runden && stand.runden[r]), Object.keys(stand.runden || {}));
if (CODE === 'TANK-6') console.log('  Sterne: ' + ['mo', 'di', 'mi', 'tag'].map((r) => r + ' ' + ((stand.runden || {})[r] || {}).sterne).join(' · '));
if (CODE === 'TANK-6' && ART === 'gut') check('Gut gespielt: mindestens 10 Sterne', ['mo', 'di', 'mi', 'tag'].reduce((s, r) => s + (((stand.runden || {})[r] || {}).sterne || 0), 0) >= 10);
if (CODE === 'TANK-6' && ART === 'schlecht') check('Schlecht gespielt: Ausraster und Fake-Karten gezählt', (((stand.runden.di || {}).daten || {}).ausraster || []).length >= 1 && (((stand.runden.di || {}).daten || {}).fakes || []).length >= 2, stand.runden.di && stand.runden.di.daten);
check('Ehrlicher Teil ausgefüllt', !!stand.check && (CODE !== 'TANK-6' || Object.keys(stand.check.woche || {}).length === 6));
if (CODE !== 'TANK-6') check('Alle Teile gespielt', !!stand.teile && Object.keys(stand.teile).length >= (CODE === 'BUS-12' ? 2 : 3), Object.keys(stand.teile || {}));
check('Blatt-Vorschau mit Bild', await L(() => { const i = document.querySelector('.kr-blatt img'); return !!(i && i.naturalWidth === 1240 && i.naturalHeight === 1754); }));
await page.click('.kr-blatt [data-w="fertig"]'); await page.waitForTimeout(1200);
check('Fenster nach „Fertig“ zu', await L(() => LYCEE.ui.ebeneArt() !== 'kurs'));
const e = await L((c) => JSON.parse(JSON.stringify(LYCEE.zustand.merke.km.fertig[c] || null)), CODE);
check('Resümee gespeichert (art spiel)', e && e.art === 'spiel' && e.spiel && e.spiel.sterne.length >= 3, e && Object.keys(e));
// BUEHNE-3 zeigt bewusst nur 4 Zeilen: die einzelnen Wahlen im Klassenchat bleiben privat
check('Lehrer-Zeilen vorhanden', e && e.spiel.lehrer.length >= (CODE === 'BUEHNE-3' ? 4 : 5), e && e.spiel.lehrer.length);
check('Privates fehlt im Resümee', e && !e.spiel.blatt.some(([k]) => /beschuldigt|Ernst genommen“ füllt|weitererzählt|mit mir gemacht/.test(k)), e && e.spiel.blatt);
// Lehrer-Ansicht
await L(() => { LYCEE.ui.ebeneZu(); });
await page.click('[data-k="mission"]'); await page.waitForTimeout(300);
await page.fill('.km-code:not(.km-partner) input', 'LEHRER'); await page.press('.km-code:not(.km-partner) input', 'Enter'); await page.waitForTimeout(300);
const liste = await L(() => (document.querySelector('.km-fenster') || {}).textContent || '');
check('Lehrer-Ansicht listet die Aktivität mit Sternen', /⭐/.test(liste), liste.slice(0, 300));
const rb = await page.$('[data-res="' + CODE + '"]'); if (rb) { await rb.click(); await page.waitForTimeout(300); }
const res = await L(() => (document.querySelector('.km-res') || {}).textContent || '');
check('Resümee zeigt Runden, Spielverlauf und Fragen', /Runden/.test(res) && /Fragen für die Gruppe/.test(res), res.slice(0, 300));
await bild('lehrer-resuemee');
check('Keine JS-Fehler', !fehler.length, fehler.slice(0, 5));
console.log('\n' + ok + ' ok, ' + bad + ' falsch · ' + protokoll.length + ' Aktionen');
await browser.close();
process.exit(bad ? 1 : 0);
