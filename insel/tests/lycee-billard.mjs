// Test: Billard im Pausenraum (Dez. 2026, „Billard … kann noch verbessert werden“). Effet-Knopf (Mitte → Nachläufer →
// Rückläufer) mit blauer Vorschau, Kraftbalken, Ansicht von oben; ein gerader Stoß mit Rückläufer lässt die Weiße
// zurückrollen, mit Nachläufer läuft sie weiter. Aufhören bringt dich zurück. Keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-billard.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 1000, height: 640 } });
// Ohne gespeicherte Einstellungen öffnet sich beim ersten Start das Einstellungsfenster (dann ruht das Spiel)
await context.addInitScript(() => { try { if (!localStorage.getItem('lycee.einstellungen')) localStorage.setItem('lycee.einstellungen', '{}'); } catch (e) { /* privat */ } });
const page = await context.newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e && e.stack || e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'billard-' + n + '.png') }) : null);

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.billard);
await page.waitForTimeout(1500);
await L(() => { window.__bi = null; LYCEE.billard.spiel({ gegner: 'Dario', gegnerId: 'dario' }).then((r) => { window.__bi = r || 'leer'; }); });
await page.waitForFunction(() => LYCEE.billard.lauf && [...document.querySelectorAll('button')].some((b) => /^Effet/.test(b.textContent)));
const knopf = (re) => L((q) => { const b = [...document.querySelectorAll('button')].find((x) => new RegExp(q).test(x.textContent)); return b ? b.textContent : null; }, re);
check('Knöpfe „Effet: Mitte“ und „Ansicht“', (await knopf('^Effet')) === 'Effet: Mitte' && !!(await knopf('^Ansicht')));
await page.keyboard.press('ArrowDown');
check('↓ = Rückläufer', (await knopf('^Effet')) === 'Effet: Rückläufer ↓');
await page.waitForFunction(() => { const o = LYCEE.billard.root.getObjectByName('weisseNachher'); return o && o.visible; }, null, { timeout: 60000 }).catch(() => {});
check('Blaue Vorschau: Weg der Weißen nach dem Treffer', await L(() => { const o = LYCEE.billard.root.getObjectByName('weisseNachher'); return !!o && o.visible; }));
await bild('01-effet');
await page.keyboard.press('KeyC');
check('C = Ansicht von oben', (await knopf('^Ansicht')) === 'Ansicht: oben');
await page.waitForTimeout(600);
await bild('02-oben');
// Gerader Stoß: Weiße und eine Kugel auf einer Linie (Anstoß-Dreieck wegräumen), Rückläufer → Weiße rollt zurück
const stoss = async (spin) => {
  await L((sp) => {
    const B = LYCEE.billard, k = B.kugeln;
    for (const q of k) { q.vx = q.vz = 0; if (q.n !== 0 && q.n !== 1) { q.drin = true; q.m.visible = false; } }
    k[1].drin = false; k[1].m.visible = true; k[1].x = 0.2; k[1].z = 0; k[0].x = -0.2; k[0].z = 0; k[0].drin = false;
    B.lauf.dran = 'ich'; B.lauf.phase = 'zielen'; B.lauf.spin = sp; B.stossTest(0, 0.45);
    window.__w0 = k[0].x;
  }, spin);
  // im langsamen Test-Browser: Physik selbst in festen Schritten rechnen
  // Geschwindigkeit der Weißen direkt nach dem ersten Treffer messen
  return L(() => { const B = LYCEE.billard; let nach = null; for (let i = 0; i < 400 && B.lauf && B.lauf.phase === 'rollen'; i++) { B.tick(0.025); if (nach === null && B.lauf.ersterKontakt) nach = +B.kugeln[0].vx.toFixed(3); } return { nach, eins: +B.kugeln[1].x.toFixed(3) }; });
};
const zur = await stoss(-1), mitte = await stoss(0), vor = await stoss(1);
console.log('  · Weiße nach dem Treffer (vx): Rückläufer', zur.nach, '· Mitte', mitte.nach, '· Nachläufer', vor.nach);
check('Rückläufer: Weiße kommt nach dem Treffer zurück', zur.nach < -0.2, zur);
check('Mitte: Weiße bleibt fast stehen', Math.abs(mitte.nach) < 0.2, mitte);
check('Nachläufer: Weiße rollt nach dem Treffer weiter', vor.nach > 0.2, vor);
await page.keyboard.press('Escape');
await page.waitForFunction(() => window.__bi, null, { timeout: 30000 }).catch(() => {});
check('Aufhören: Knöpfe weg, Steuerung frei', !(await knopf('^Effet')) && (await L(() => LYCEE.steuerung.frei && !LYCEE.steuerung.kameraAus)));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 4));
console.log(`lycee-billard :: ${ok} ok, ${bad} Fehler`);
await browser.close();
process.exit(bad ? 1 : 0);
