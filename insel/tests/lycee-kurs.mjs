// Test: REAL-TALK-Aktivitäten im eigenen Fenster (kurs/). Code im 🎟-Fenster eingeben, Aktivität automatisch durchspielen
// (SPIELART=gut: echte Tankstellen, ruhig bleiben · SPIELART=schlecht: Fake-Karten, laut werden, Auslöser zuerst tippen),
// ehrlichen Teil ausfüllen, Blatt erzeugen (PNG/PDF), Resümee in der Lehrer-Ansicht prüfen (private Felder fehlen).
// Aufruf: node build-lycee.mjs && node tests/lycee-kurs.mjs [CODE]   · BILDER=1 → Bildschirmfotos nach SHOTS (iPad quer, 2×)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { TAGE, T } from '../src/lycee/kurs/tank-daten.js';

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
  return L(({ ART, ECHT, FAKE, ZIEL, GEF }) => {
    const s = document.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
    const ueber = document.querySelector('.kr-ueber'); if (ueber) { const b = ueber.querySelector('[data-u="zu"], [data-f="1"]'); if (b) { b.click(); return 'ueber'; } }
    const k = (x) => s.querySelector(x);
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
  }, { ART, ECHT, FAKE, ZIEL, GEF });
}

const protokoll = [];
const gesehen = new Set();
const merkeBild = async (n) => { if (!gesehen.has(n)) { gesehen.add(n); await page.waitForTimeout(900); await bild(n); } };
for (let i = 0; i < 900; i++) {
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
    if (s.querySelector('.kr-blatt img')) return 'blatt';
    if (s.querySelector('.kt-netz')) return 'kette';
    if (s.querySelector('.gz-fall .tk-rueck, .tk-rueck .kr-hinweis') && s.querySelector('.gz-fall')) return 'grauzone';
    if (s.querySelector('.st-druck')) return 'stuhl';
    if (s.querySelector('.kt-handy .kt-blase.ich')) return 'handy';
    if (s.querySelector('.sn-zahl')) return 'sinne';
    return '';
  });
  if (sicht) await merkeBild(sicht);
  if (sicht === 'blatt') break;
  const a = await aktion();
  protokoll.push(a);
  if (a === 'uebersicht-fertig') { const c = await page.$('.tk-check-karte:not(.zu)'); if (c) { await c.click(); protokoll.push('check-start'); } else break; }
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
if (CODE !== 'TANK-6') check('Alle Teile gespielt', !!stand.teile && Object.keys(stand.teile).length >= 3, Object.keys(stand.teile || {}));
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
