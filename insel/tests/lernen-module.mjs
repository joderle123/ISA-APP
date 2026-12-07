// Test: alle Prüfungs-Trainings in der Lern-App (dist/lernen.html) – Durchlauf durch ① Lernen, ② Üben, ③ Wie im Test jeder Etappe:
// jede Regel-Seite öffnen, die Aufgaben danach richtig lösen, auf Fehler, „undefined/NaN“ und sehr lange Seiten (Handy) prüfen.
// Aufruf: node build-lernen.mjs && node tests/lernen-module.mjs [TEST-FR2 TEST-MA5 …]   (BREIT/HOCH: Fenstergröße, Standard Handy 390 × 844; STUFEN=lernen für nur ①)
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');

const HIER = dirname(fileURLToPath(import.meta.url));
const DATEI = 'file://' + (process.env.LERNEN || join(HIER, '..', 'dist', 'lernen.html'));
const B = Number(process.env.BREIT || 390), H = Number(process.env.HOCH || 844);
const STUFEN = (process.env.STUFEN || 'lernen,ueben,test').split(',');   // ① Lernen, ② Üben, ③ Wie im Test
const OHNE = (process.env.OHNE || '').split(',').filter(Boolean);   // Etappen auslassen, z. B. OHNE=ecrit (Schreib-Etappe von TEST-FR1 hat eine eigene Oberfläche)
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 400) : '')); } };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: B, height: H }, deviceScaleFactor: 1, hasTouch: true });
const page = await ctx.newPage(); page.setDefaultTimeout(60000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
await page.goto(DATEI + '?test');
await page.waitForFunction(() => window.LERNEN);
await L(() => { window.__kursSchnell = true; });
const CODES = process.argv.slice(2).length ? process.argv.slice(2) : await L(() => LERNEN.codes().filter((c) => /^TEST-/.test(c)));

// ein Schritt: Regel-Seiten prüfen und bestätigen, Aufgaben mit der Lösung aus window.__pf beantworten
const schritt = () => L(() => {
  const kr = document.querySelector('.kr'); if (!kr) return 'zu';
  const ue = kr.querySelector('.kr-ueber [data-e="ok"], .kr-ueber [data-u="zu"]'); if (ue) { ue.click(); return 'ueber'; }
  const s = kr.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
  if (s.querySelector('.pf-ende [data-w="uebersicht"]')) return 'ende';
  if (s.querySelector('.pf-weg')) return 'karte';
  const P = (window.__probleme = window.__probleme || []), T = s.textContent;
  if (/\bundefined\b|\bNaN\b|\[object/.test(T)) P.push('undefined/NaN: ' + T.slice(0, 80));
  const kick = (el) => { if (!el) return false; el.click(); return true; };
  const pf = window.__pf || {};
  if (/Regel \d+ von \d+/.test(T) && s.querySelector('.kr-h2') && !s.dataset.gemessen) {
    s.dataset.gemessen = 1;
    const titel = s.querySelector('.kr-h2').textContent.trim(), hoch = s.scrollHeight, woerter = T.split(/\s+/).length;
    (window.__regeln = window.__regeln || []).push({ titel, hoch, woerter, test: /So fragt der Test|Comme dans le test|Wie im Test/i.test(T) });
  }
  if (/Mein Text · Satz/.test(T) && !s.dataset.t) { s.dataset.t = 1; const o = s.querySelector('.kr-chip'); if (o) o.click(); else { const inp = s.querySelector('.pf-ein'); inp.value = 'Sam'; } kick(s.querySelector('[data-w="weiter"]')); return 'textbau'; }
  if (kick(s.querySelector('.pf-rueck [data-w="weiter"]'))) return 'weiter';
  const a = s.querySelector('.pf-aufgabe');
  if (a && !a.dataset.t) {
    a.dataset.t = 1;
    const opt = (o) => s.querySelector('.pf-opt[data-o="' + CSS.escape(o) + '"]');
    if (pf.typ === 'wahl') { const r = [].concat(pf.loesung); if (s.querySelector('[data-w="pruefen"]')) { r.forEach((o) => kick(opt(o))); kick(s.querySelector('[data-w="pruefen"]')); return 'mehrfach'; } kick([...s.querySelectorAll('.pf-opt')].find((b) => r.includes(b.dataset.o))); return 'wahl'; }
    if (pf.typ === 'zwei') { [0, 1].forEach((g) => kick(s.querySelector('[data-g="' + g + '"] .pf-opt[data-o="' + CSS.escape(pf.loesung[g]) + '"]'))); kick(s.querySelector('[data-w="pruefen"]')); return 'zwei'; }
    if (pf.typ === 'tippen' || pf.typ === undefined) { const inp = s.querySelector('.pf-ein'); if (inp) inp.value = pf.loesung; kick(s.querySelector('[data-w="pruefen"]')); return 'tippen'; }
    if (pf.typ === 'kacheln') { for (const t of pf.loesung) kick([...s.querySelectorAll('.pf-kacheln .pf-kachel:not(.weg)')].find((b) => b.textContent === t)); kick(s.querySelector('[data-w="pruefen"]')); return 'kacheln'; }
    if (pf.typ === 'lesen') { kick(s.querySelector('.pf-satz[data-i="' + pf.loesung.satz[0] + '"]')); return 'lesen1'; }
    if (pf.typ === 'produktion') { s.querySelector('textarea').value = pf.loesung; kick(s.querySelector('[data-w="fertig"]')); return 'produktion'; }
    return 'unbekannt:' + pf.typ;
  }
  if (pf.typ === 'lesen2') { const bau = s.querySelector('.pf-bau'); if (bau && !bau.dataset.t) { bau.dataset.t = 1; for (const t of pf.loesung) kick([...bau.querySelectorAll('.pf-kacheln .pf-kachel:not(.weg)')].find((b) => b.textContent === t)); kick(bau.querySelector('[data-w="pruefen"]')); return 'lesen2'; } }
  if (kick(s.querySelector('[data-w="los"]'))) return 'los';
  if (kick(s.querySelector('[data-w="ok"], [data-w="weiter"]'))) return 'ok';
  return 'warte';
});

const lang = [];
for (const code of CODES) {
  console.log('\n' + code);
  await L((c) => { window.__probleme = []; window.__regeln = []; LERNEN.starten(c); }, code);
  await page.waitForSelector('.ly-ebene:not([hidden]) .kr');
  for (let i = 0; i < 40 && !(await L(() => !!document.querySelector('.pf-weg'))); i++) { await L(() => { const b = document.querySelector('.kr-ueber [data-e="ok"]'); if (b) b.click(); }); await page.waitForTimeout(150); }
  const ET = (await L(() => [...document.querySelectorAll('.pf-weg [data-w^="et:"]')].map((b) => b.dataset.w.slice(3)))).filter((e) => !OHNE.includes(e));
  let alleOk = ET.length > 0, info = [];
  for (const e of ET) for (const stufe of STUFEN) {
    await page.click('[data-w="et:' + e + '"]'); await page.waitForTimeout(150);
    await page.click('[data-w="' + stufe + ':' + e + '"]'); await page.waitForTimeout(150);
    let r = '', n = 0;
    for (; n < 600; n++) { r = await schritt(); if (r === 'ende' || r === 'karte' || r.startsWith('unbekannt')) break; await page.waitForTimeout(r === 'warte' ? 200 : 50); }
    if (r !== 'ende') { alleOk = false; info.push(e + ' ' + stufe + ': ' + r + ' nach ' + n + ' Schritten'); }
    if (await L(() => !!document.querySelector('.pf-ende [data-w="uebersicht"]'))) { await page.click('.pf-ende [data-w="uebersicht"]'); await page.waitForSelector('.pf-weg'); }
  }
  check(STUFEN.join(' + ') + ' in allen ' + ET.length + ' Etappen durchgespielt', alleOk, info);
  if (STUFEN.includes('test')) check('alle Etappen „wie im Test“ geschafft', await L((c) => { const st = LERNEN.stand(c); return st.et === st.etn; }, code), await L((c) => LERNEN.stand(c), code));
  const P = await L(() => window.__probleme), R = await L(() => window.__regeln);
  check(R.length + ' Regel-Seiten ohne undefined/NaN', !P.length, P.slice(0, 3));
  check('jede Regel-Seite zeigt, wie der Test fragt', R.every((x) => x.test), R.filter((x) => !x.test).map((x) => x.titel));
  for (const x of R) if (x.hoch > H * 3.2) lang.push(code + ' · ' + x.titel + ' · ' + Math.round(x.hoch / H * 10) / 10 + ' Bildschirme · ' + x.woerter + ' Wörter');
  console.log('  Regel-Seiten: längste ' + Math.max(...R.map((x) => x.hoch)) + ' px (' + (Math.round(Math.max(...R.map((x) => x.hoch)) / H * 10) / 10) + ' Bildschirme)');
  await L(() => { const z = document.querySelector('.kr-kopf [data-k="zu"]'); if (z) z.click(); });
  await page.waitForTimeout(200);
  await L(() => { const b = document.querySelector('.kr-ueber [data-f="1"]'); if (b) b.click(); });
  await page.waitForFunction(() => !LERNEN.offen(), null, { timeout: 20000 }).catch(() => {});
}
console.log('\nSehr lange Regel-Seiten (mehr als 3 Bildschirme, nur Hinweis):\n' + (lang.length ? lang.map((x) => '  · ' + x).join('\n') : '  keine'));
check('keine Fehler in der Konsole', !fehler.length, fehler.slice(0, 5));
await browser.close();
console.log('\n' + ok + ' ok, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
