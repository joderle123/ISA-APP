// Test: Modul 1–9 und Technique 7e/6e/5e – Startbildschirm, Platz, Codes, 🎟-Fenster, Trainings öffnen (Auftrag 25.12.2026)
// Aufruf: DIST=<datei> node tests/lycee-stufen.mjs   (BILD=<prefix> → Bildschirmfotos, B/H = Fenstergröße)
import { launch } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) { ok++; console.log('  ✓ ' + n); } else { bad++; console.log('  ✗ ' + n + (i !== undefined ? ' → ' + JSON.stringify(i).slice(0, 300) : '')); } };
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: +(process.env.B || 1180), height: +(process.env.H || 820) } })).newPage();
page.setDefaultTimeout(120000); const fehler = []; page.on('pageerror', (e) => fehler.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a), bild = (n) => (process.env.BILD ? page.screenshot({ path: process.env.BILD + n + '.png' }) : null);
await page.goto('file://' + DIST + '?test&q=low'); await page.waitForSelector('.ly-k-titel', { timeout: 240000 });
await L(() => document.querySelector('[data-a="neu"]').click()); await page.waitForSelector('[data-f="1"]'); await L(() => document.querySelector('[data-f="1"]').click());
await page.waitForSelector('.ly-w-name input'); await page.fill('.ly-w-name input', 'Robin');
check('Start: Mathe mit neun Modulen', (await L(() => [...document.querySelectorAll('.ly-w-mo .ly-w-mreihe')].map((r) => r.querySelectorAll('button').length))).join() === '9,9,9');
await bild('start1'); await page.click('[data-weg="te"]'); check('Technique: Klassen 7e, 6e, 5e', (await L(() => [...document.querySelectorAll('[data-te]')].filter((b) => b.offsetParent).map((b) => b.textContent))).join() === '7e,6e,5e');
await page.click('[data-te="16"]'); await bild('start2'); await L(() => document.querySelector('[data-a="start"]').click());
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.zustand.name === 'Robin', null, { timeout: 240000 }); await page.waitForTimeout(1500);
check('Gespeichert: alle drei Fächer 6e', await L(() => LYCEE.zustand.mathe.modul === 16 && LYCEE.zustand.fach.deutsch.modul === 16 && LYCEE.zustand.fach.francais.modul === 16), await L(() => [LYCEE.zustand.mathe, LYCEE.zustand.fach]));
await L(() => { LYCEE.ui.atemMs = 30; for (let i = 0; i < 6; i++) document.querySelectorAll('.ly-ebene:not([hidden]) [data-w="ueberspringen"], .ly-ebene:not([hidden]) .ly-primaer').forEach((b) => b.click()); if (LYCEE.ui.ebeneZu) LYCEE.ui.ebeneZu(); });
await page.waitForTimeout(800);
// 🎟-Fenster
await L(() => LYCEE.km.fenster('', 'pt')); await page.waitForSelector('.km-pt');
check('Übersicht: neun Technique-Trainings startbar', (await L(() => document.querySelectorAll('.km-pt-m.te[data-start]').length)) === 9); await bild('pt');
check('Übersicht passt in die Breite', await L(() => { const f = document.querySelector('.km-fenster'); return f.scrollWidth <= f.clientWidth + 1; }));
// Jedes Training öffnet mit seinen Etappen, jede Regel zeigt sich ohne Fehler
for (const c of ['TEST-MA7E', 'TEST-MA6E', 'TEST-MA5E', 'TEST-DE7E', 'TEST-DE6E', 'TEST-DE5E', 'TEST-FR7E', 'TEST-FR6E', 'TEST-FR5E']) {
  await L((c) => { LYCEE.ui.ebeneZu && LYCEE.ui.ebeneZu(); LYCEE.km.spielStart(c); }, c); await page.waitForFunction(() => LYCEE.km.kursOffen()); await page.waitForTimeout(700);
  const t = await L(() => document.body.innerText); check(c + ' öffnet: Technique ' + c.slice(-2).toLowerCase(), new RegExp('Technique ' + c.slice(-2).toLowerCase(), 'i').test(t) && !/undefined|NaN/.test(t), t.slice(-300)); await bild(c);
  await L(() => { document.querySelectorAll('.kr-ueber [data-e="ok"]').forEach((b) => b.click()); }); await page.waitForTimeout(300); await bild(c + '-weg');
  await page.click('.kr [data-k="zu"]'); await page.waitForTimeout(250); await L(() => { const b = document.querySelector('.kr-ueber [data-f="1"]'); if (b) b.click(); });
  await page.waitForFunction(() => !LYCEE.km.kursOffen(), null, { timeout: 8000 }).catch(async () => check(c + ' schließt', false, await L(() => [...document.querySelectorAll('.kr button')].map((b) => b.className + ':' + b.textContent).slice(0, 12))));
}
check('Keine Fehler in der Konsole', !fehler.length, fehler); console.log(ok + ' ok, ' + bad + ' Fehler'); await browser.close(); process.exit(bad ? 1 : 0);
