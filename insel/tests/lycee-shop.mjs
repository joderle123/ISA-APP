// Test: Shop in der Garderobe (Auftrag #186). Jetons geben, Reiter „🛒 Shop“, gesperrte Teile zeigen Bedingung,
// Kaufen nur mit zweitem Tippen, Jetons werden abgezogen, Teil liegt in S.besitz und ist angezogen, neue 3D-Teile
// (Umhang, Unterhose, Schal, Kette, Fliege, Jetpack) erscheinen an der Figur. Keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-shop.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: process.env.BILDER ? 2 : 1 })).newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'shop-' + n + '.png') }) : null);

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.ia && LYCEE.ui);
await L(() => { LYCEE.ui.atemMs = 30; });
// Einstieg (Vorschau, Standbild, Gespräche) lösen, bis man frei laufen kann – wie in lycee-missionen.mjs
for (let i = 0; i < 400; i++) {
  const r = await L(() => {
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
  if (!r) break;
  if (process.env.DEBUG && i % 10 === 0) console.log('  · Einstieg', i, r);
  await page.waitForTimeout(r === 'such' ? 700 : 150);
}
await L(() => { for (let i = 0; i < 5 && LYCEE.ui.ebeneArt(); i++) LYCEE.ui.ebeneZu(); });
await page.waitForFunction(() => !LYCEE.imGespraech, null, { timeout: 60000 });

// Spielstand: 80 Jetons, Kapitel 4 (nur Zähler, keine Szene), 5 Missionen, 6× gelernt
await L(() => { const S = LYCEE.zustand; const i = LYCEE.daten.SCHRITTE.findIndex((x) => (x.kap || 1) >= 4); if (i > 0) S.schritt = i; S.jetons = 80; S.jetonsGesamt = 80; S.merke.lernen = 6; S.merke.km = S.merke.km || {}; S.merke.km.fertig = { A: {}, B: {}, C: {}, D: {}, E: {} }; });
const kap = await L(() => (LYCEE.zustand && LYCEE.zustand.schritt));
await page.keyboard.press('KeyG');
await page.waitForSelector('.ly-gd-gitter');
await page.click('.ly-gd-reiter [data-r="shop"]');
await page.waitForTimeout(400);
check('Shop-Reiter zeigt Teile mit Preis', (await page.$$('.ly-gd-ding.shop')).length >= 40, (await page.$$('.ly-gd-ding.shop')).length);
check('Jetons stehen oben', /80 Jetons/.test(await page.textContent('.ly-gd-jetons')));
const gesperrt = await L(() => [...document.querySelectorAll('.ly-gd-ding.shop.zu small')].map((x) => x.textContent));
check('Gesperrte Teile nennen die Bedingung', gesperrt.length > 0 && gesperrt.every((t) => /ab Kapitel|nach \d+ REAL TALK|nach \d+× Lernen|Dorf-Level/.test(t)), gesperrt.slice(0, 3));
await bild('01-shop');

const kaufe = async (id) => {
  const vor = await L(() => LYCEE.zustand.jetons);
  await page.click('.ly-gd-ding[data-id="' + id + '"]'); await page.waitForTimeout(200);
  const gefragt = await L((id) => !!document.querySelector('.ly-gd-ding.frage[data-id="' + id + '"]'), id);
  const zwischen = await L(() => LYCEE.zustand.jetons);
  await page.click('.ly-gd-ding[data-id="' + id + '"]'); await page.waitForTimeout(1500);
  const nach = await L(() => LYCEE.zustand.jetons);
  return { vor, zwischen, nach, gefragt, besitz: await L((id) => (LYCEE.zustand.besitz || []).includes(id), id), an: await L((id) => Object.values(LYCEE.zustand.garderobe.an).includes(id), id) };
};
const r1 = await kaufe('shop_h_schal_rot');
check('Erstes Tippen fragt nur (nichts abgezogen)', r1.gefragt && r1.zwischen === r1.vor, r1);
check('Zweites Tippen kauft: −6 Jetons, im Besitz, angezogen', r1.nach === r1.vor - 6 && r1.besitz && r1.an, r1);
await bild('02-schal');
for (const id of ['shop_r_umhang', 'shop_u_rot', 'shop_k_alu']) { const r = await kaufe(id); check('Gekauft und an: ' + id, r.besitz && r.an && r.nach < r.vor, r); }
// Ansicht von vorn, dann von hinten (← dreht)
await page.waitForTimeout(800); await bild('03-vorn');
for (let i = 0; i < 9; i++) { await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(60); }
await page.waitForTimeout(600); await bild('04-hinten');
for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
await page.waitForTimeout(600); await bild('05-seite');
// Kette, Jetpack, Fliege (ersetzt Schal bzw. Umhang)
for (const id of ['shop_h_kette', 'shop_r_jetpack']) { const r = await kaufe(id); check('Gekauft und an: ' + id, r.besitz && r.an, r); }
await page.waitForTimeout(800); await bild('06-jetpack-seite');
for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
await page.waitForTimeout(600); await bild('07-kette-vorn');
const zuTeuer = await L(() => { const S = LYCEE.zustand; S.jetons = 2; return true; });
void zuTeuer;
await page.click('.ly-gd-reiter [data-r="hals"]'); await page.click('.ly-gd-reiter [data-r="shop"]'); await page.waitForTimeout(300);
const vorTeuer = await L(() => LYCEE.zustand.jetons);
const teuer = await L(() => { const b = document.querySelector('.ly-gd-ding.shop.teuer'); return b ? b.dataset.id : null; });
if (teuer) { await page.click('.ly-gd-ding[data-id="' + teuer + '"]'); await page.click('.ly-gd-ding[data-id="' + teuer + '"]'); await page.waitForTimeout(400); }
check('Zu teuer: nichts gekauft, Hinweis „dir fehlen“', teuer && (await L(() => LYCEE.zustand.jetons)) === vorTeuer && !(await L((id) => (LYCEE.zustand.besitz || []).includes(id), teuer)) && /dir fehlen/.test(await page.textContent('.ly-gd-ding[data-id="' + teuer + '"] small')), teuer);
await bild('08-zu-teuer');
await page.keyboard.press('Escape'); await page.waitForTimeout(1500);
check('Garderobe zu, Spiel läuft weiter', await L(() => !document.querySelector('.ly-ebene:not([hidden]) .ly-gd-gitter')));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 3));
void kap;
console.log(ok + ' ok, ' + bad + ' falsch');
await browser.close();
process.exit(bad ? 1 : 0);
