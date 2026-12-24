// Test: Tischtennis mit Hilfe (Dez. 2026, „Ping-Pong ist ultra schwer“). Ein kleiner Bot im Browser drückt E,
// sobald der Ring grün ist – so wie ein Kind, das auf den Ring schaut. Geprüft: Ring erscheint, die Figur läuft
// selbst zum Ball, Ballwechsel gelingen, man macht Punkte; Knopf „Hilfe: an“ ↔ „Profi“; Aufhören; keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-tt.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 900, height: 600 } })).newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'tt-' + n + '.png') }) : null);

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.tt3d && LYCEE.welt.orte.tischtennis);
await page.waitForTimeout(1500);
await L(() => { try { localStorage.removeItem('lycee.tt.profi'); } catch (e) { /* privat */ } const T = LYCEE.welt.orte.tischtennis; LYCEE.teleport({ x: T.x, z: T.z + 2.2 }); });
await page.waitForTimeout(500);
// Spiel starten (nicht abwarten – das Versprechen löst sich erst am Ende)
await L(() => { window.__tt = null; LYCEE.tt3d.spiel({ tisch: LYCEE.welt.orte.tischtennis, gegnerId: 'ben', gegnerName: 'Ben', staerke: 1.2 }).then((r) => { window.__tt = r; }); });
await page.waitForSelector('.ly-tt');
check('Tischtennis offen, Knopf „Hilfe: an“', /Hilfe: an/.test(await page.textContent('.ly-tt-hilfe')));
check('Tipp erklärt den Ring', /Ring/.test(await page.textContent('.ly-tt-tipp')));
// Bot: Aufschlag, wenn „Dein Aufschlag“; sonst E, wenn der Ring grün ist. Der Test-Browser zeichnet nur wenige Bilder
// pro Sekunde – darum rechnet der Bot das Spiel selbst in festen Schritten (1/30 s), wie auf einem iPad.
await L(() => {
  const taste = (typ) => document.dispatchEvent(new KeyboardEvent(typ, { code: 'KeyE', bubbles: true }));
  window.__bot = { ringe: 0, druecke: 0, s0: null, lief: 0, t: 0, letzterRing: -9, letzterAuf: -9 };
  let war = false;
  const bot = () => {
    const B = window.__bot, tt = document.querySelector('.ly-tt'); if (!tt) return;
    const ring = tt.querySelector('.ly-tt-ring'), auf = tt.querySelector('[data-t="auf"]').textContent, sichtbar = !!(ring && !ring.hidden);
    if (sichtbar) { B.ringe++; B.letzterRing = B.t; }
    const s = LYCEE.steuerung.pos.x; if (B.s0 === null) B.s0 = s; if (Math.abs(s - B.s0) > 0.15) B.lief = 1;
    const jetzt = sichtbar && ring.classList.contains('jetzt');
    if (jetzt && !war) { taste('keydown'); taste('keyup'); B.druecke++; }
    else if (/Dein Aufschlag/.test(auf) && B.t - B.letzterRing > 2 && B.t - B.letzterAuf > 2.5) { B.letzterAuf = B.t; taste('keydown'); taste('keyup'); }
    war = jetzt;
  };
  window.__schritte = (n) => { for (let k = 0; k < n; k++) { const l = LYCEE.tt3d.lauf; if (!l) return; bot(); l.tick(1 / 30); window.__bot.t += 1 / 30; } };
});
const tafel = () => L(() => ({ ich: +document.querySelector('.ly-tt [data-t="p0"]').textContent, er: +document.querySelector('.ly-tt [data-t="p1"]').textContent, auf: document.querySelector('.ly-tt [data-t="auf"]').textContent }));
let maxWechsel = 0, stand = null;
for (let i = 0; i < 60; i++) {
  await L(() => window.__schritte(60));   // 2 s Spielzeit
  if (!(await page.$('.ly-tt'))) break;
  stand = await tafel();
  const m = /Ballwechsel (\d+)/.exec(stand.auf); if (m) maxWechsel = Math.max(maxWechsel, +m[1]);
  if (i === 20) await bild('01-spiel');
  if (stand.ich + stand.er >= 8) break;
}
const bot = await L(() => window.__bot);
console.log('  · Stand', JSON.stringify(stand), 'Bot', JSON.stringify(bot), 'längster Ballwechsel ≥', maxWechsel);
check('Ring erscheint, wenn der Ball kommt', bot.ringe > 10, bot);
check('Figur läuft von selbst zum Ball', bot.lief === 1, bot);
check('Mit dem Ring gelingen Punkte', stand && stand.ich >= 1, stand);
check('Ballwechsel kommen zustande', maxWechsel >= 3 || (stand && stand.ich >= 3), maxWechsel);
// Profi-Knopf schaltet um und wird gemerkt
await page.click('.ly-tt-hilfe');
check('Knopf schaltet auf „Profi“ (gemerkt)', /Profi/.test(await page.textContent('.ly-tt-hilfe')) && (await L(() => localStorage.getItem('lycee.tt.profi'))) === '1');
await page.click('.ly-tt-hilfe');
await page.click('.ly-tt-weg');
await page.waitForFunction(() => !document.querySelector('.ly-tt'), null, { timeout: 30000 });
check('Aufhören: Spiel zu, Steuerung frei', await L(() => LYCEE.steuerung.frei && !LYCEE.steuerung.kameraAus));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 4));
console.log(`lycee-tt :: ${ok} ok, ${bad} Fehler`);
await browser.close();
process.exit(bad ? 1 : 0);
