// Test: Lern-App „Lernen – Kompass und Fächer“ (dist/lernen.html). Startseite mit 5 Bereichen und allen Themen, Themen-Seite,
// ein Kompass-Kapitel ganz durchspielen (Fortschritt, Speicher lernen.stand.v1), Fächer mit 27 Modulen, Prüfungs-Training öffnen und
// pausieren, Annexe-Stand wird nur gelesen und zählt mit, Handy hoch und quer ohne seitliches Scrollen.
// Aufruf: node build-lernen.mjs && node tests/lernen.mjs [KP02-1]   · BILDER=1 → Bildschirmfotos nach SHOTS
import { SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');

const HIER = dirname(fileURLToPath(import.meta.url));
const DATEI = 'file://' + join(HIER, '..', 'dist', 'lernen.html');
const KAPITEL = process.argv[2] || 'KP02-1';
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
// Schritt-Logik der Kompass-Tests (ein Tipp je Aufruf)
const quelle = readFileSync(join(HIER, 'lycee-kompass.mjs'), 'utf8');
const a = quelle.indexOf('  return L(() => {\n') + '  return L(() => {\n'.length, b = quelle.indexOf('\n  });\n}', a);
const SCHRITT = new Function(quelle.slice(a, b));

const browser = await chromium.launch();
async function seite(viewport, vorher) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage(); page.setDefaultTimeout(60000);
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  if (vorher) await page.addInitScript(vorher);
  await page.goto(DATEI + '?test');
  await page.waitForFunction(() => window.LERNEN);
  await page.evaluate(() => { window.__kursSchnell = true; });
  return { ctx, page, fehler, L: (f, x) => page.evaluate(f, x) };
}
const bild = async (page, n) => { if (process.env.BILDER) await page.screenshot({ path: join(SHOTS, 'lernen-' + n + '.png') }); };

{
  console.log('\niPad quer (1180 × 820)');
  const { ctx, page, fehler, L } = await seite({ width: 1180, height: 820 });
  check('5 Bereiche auf der Startseite', (await L(() => document.querySelectorAll('.bereich').length)) === 5);
  check('16 Themen', (await L(() => document.querySelectorAll('.thema').length)) === 16);
  await bild(page, '01-kompass');
  await L(() => document.querySelector('[data-a="heft"][data-h="02"]').click());
  check('Themen-Seite Gefühle mit 4 Kapiteln', (await L(() => document.querySelectorAll('.kapitel li').length)) === 4 && /Gefühle/.test(await L(() => document.querySelector('.heft-kopf h2').textContent)));
  await bild(page, '02-thema');
  await L((c) => document.querySelector('[data-a="start"][data-c="' + c + '"]').click(), KAPITEL);
  await page.waitForSelector('.ly-ebene:not([hidden]) .kr-buehne .kr-seite');
  check('Kurs-Fenster offen (' + KAPITEL + ')', await L(() => LERNEN.offen()));
  await bild(page, '03-kurs-start');
  let n = 0, gesehen = new Set(), nr = 3;
  for (let i = 0; i < 3000 && (await L(() => LERNEN.offen())); i++) {
    if (process.env.BILDER) { const k = await L(() => ((document.querySelector('.kr-buehne .kr-kicker') || {}).textContent || '')); if (!gesehen.has(k) && nr < 16) { gesehen.add(k); await bild(page, String(++nr).padStart(2, '0') + '-kurs'); } }
    const s = await L(SCHRITT); n++;
    if (s === 'blatt') await L(() => { window.__kpFertig = true; });
    if (s === 'uebersicht' || s === 'leer') break;
    await page.waitForTimeout(s === 'warten' ? 100 : 40);
  }
  await page.waitForFunction(() => !LERNEN.offen(), null, { timeout: 20000 }).catch(() => {});
  check('Kapitel ganz gespielt (' + n + ' Schritte)', await L((c) => LERNEN.stand(c).f, KAPITEL), await L((c) => LERNEN.stand(c), KAPITEL));
  check('Speicher lernen.stand.v1', await L((c) => { const d = JSON.parse(localStorage.getItem('lernen.stand.v1')); return !!(d && d.merke.km.spiele[c] && d.merke.km.spiele[c].profil && d.merke.km.fertig[c]); }, KAPITEL));
  check('Themen-Seite zeigt ✓', await L((c) => /geschafft/.test(document.querySelector('[data-c="' + c + '"]').textContent), KAPITEL));
  check('„Weiter, wo du warst“ auf der Startseite', await L(() => { document.querySelector('[data-a="heft"][data-h=""]').click(); return !!document.querySelector('.weiter'); }));
  await L(() => document.querySelector('[data-a="tab"][data-t="faecher"]').click());
  check('Fächer: 27 Module', (await L(() => document.querySelectorAll('.modul').length)) === 27);
  await bild(page, '20-faecher');
  await L(() => document.querySelector('[data-c="TEST-MA5"]').click());
  await page.waitForSelector('.ly-ebene:not([hidden]) .kr');
  await page.waitForTimeout(300);
  await L(() => { const b = document.querySelector('.kr-ueber [data-e="ok"]'); if (b) b.click(); });
  await page.waitForSelector('.ly-ebene:not([hidden]) .kr-buehne .kr-seite');
  check('Vorarbeiten: Mathe Modul 5 öffnet', /Mathe · Modul 5/.test(await L(() => document.querySelector('.kr-titel small').textContent)));
  await bild(page, '21-modul');
  await L(() => document.querySelector('.kr-kopf [data-k="zu"]').click());
  await page.waitForSelector('.kr-ueber [data-f="1"]'); await L(() => document.querySelector('.kr-ueber [data-f="1"]').click());
  await page.waitForFunction(() => !LERNEN.offen());
  check('Pausieren schließt das Fenster', await L(() => document.querySelector('.ly-ebene').hidden));
  check('keine Fehler (iPad)', !fehler.length, fehler.slice(0, 5));
  await ctx.close();
}
{
  console.log('\nHandy hoch (390 × 844) mit Annexe-Stand');
  const { ctx, page, fehler, L } = await seite({ width: 390, height: 844 }, () => {
    if (!localStorage.getItem('lycee.stand')) localStorage.setItem('lycee.stand', JSON.stringify({ merke: { km: { spiele: { 'KP01-1': { profil: true, teile: {} } } } } }));
  });
  check('Annexe-Kapitel zählt als geschafft', await L(() => LERNEN.stand('KP01-1').f && LERNEN.stand('KP01-1').annexe));
  check('kein seitliches Scrollen (Kompass)', await L(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await bild(page, '30-handy-kompass');
  await L(() => document.querySelector('[data-a="tab"][data-t="faecher"]').click());
  check('kein seitliches Scrollen (Fächer)', await L(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await bild(page, '31-handy-faecher');
  await L(() => { document.querySelector('[data-a="tab"][data-t="kompass"]').click(); document.querySelector('[data-a="heft"][data-h="12"]') && document.querySelector('[data-a="heft"][data-h="02"]').click(); });
  await L(() => document.querySelector('[data-a="start"][data-c="KP02-2"]').click());
  await page.waitForSelector('.ly-ebene:not([hidden]) .kr-buehne .kr-seite');
  check('Kurs-Fenster passt auf das Handy', await L(() => document.querySelector('.kr').getBoundingClientRect().width <= innerWidth + 1));
  await bild(page, '32-handy-kurs');
  check('keine Fehler (Handy)', !fehler.length, fehler.slice(0, 5));
  await ctx.close();
}
await browser.close();
console.log('\n' + ok + ' ok, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
