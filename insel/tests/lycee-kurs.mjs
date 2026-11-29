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
  return L(({ ART, ECHT, FAKE, ZIEL, GEF, SZENEN, KEHR, MARKT, MOMENTE, LEITERN, REGLER, WER, NOAH, WETTE, KARTEN, LAEUFE, WUTKARTEN, ZONEN_CHECK }) => {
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
    if (halten && halten.isConnected) {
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
    if (ich) { if (!s.querySelector('.z20-p.luft, .z20-p.spricht') && (window.__auto.ichZeit || 0) < performance.now() - 1200) { window.__auto.ichZeit = performance.now(); ich.click(); return 'ich'; } return 'warten'; }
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
      if (!s.querySelector('.stk-k.an')) { const b = szK.find((x) => ART === 'gut' ? p.passt.includes(x.dataset.k) : !p.passt.includes(x.dataset.k)) || szK[0]; return druck(b, 'markt-karte:' + b.dataset.k); }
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
    if (scanZ) { const reihe = ART === 'gut' ? ['bauch', 'handL', 'kopf', 'brust', 'hals'] : ['beinL', 'armL', 'bauch', 'kopf', 'brust', 'hals']; const z = reihe.map((id) => s.querySelector('.al-scanfig .al-zone[data-z="' + id + '"]:not(.gescannt)')).find(Boolean); if (z) { z.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'scan'; } }
    const lina = s.querySelector('.kr-raster [data-w="raus"]:not([disabled])'); if (lina) return druck(ART === 'gut' ? lina : s.querySelector('.kr-raster [data-w="laecheln"]'), 'lina');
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
    if (s.querySelector('.mi-bau') && !s.querySelector('[data-a].an')) return druck(s.querySelector('[data-a="' + (ART === 'gut' ? 'nicht' : 'du') + '"]'), 'bau-a');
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
    if (felder.length) { const t = felder[0]; window.__auto.gesehen['f' + t.dataset.feld] = 1; t.value = 'Test ' + t.dataset.feld; t.dispatchEvent(new Event('input', { bubbles: true })); return 'feld'; }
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
  }, { ART, ECHT, FAKE, ZIEL, GEF, SZENEN, KEHR, MARKT, MOMENTE, LEITERN, REGLER, WER, NOAH, WETTE, KARTEN, LAEUFE, WUTKARTEN, ZONEN_CHECK });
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
  protokoll.push(a);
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
check('Lehrer-Zeilen vorhanden', e && e.spiel.lehrer.length >= 5);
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
