// Test: Streetball 3 gegen 3 am Hof-Korb (Auftrag Dez. 2026). Start über den Spielpunkt am Korbfeld, Anzeige (Stand,
// Wurfuhr, Knöpfe), Pass zur Mitspielerin/zum Mitspieler, Wurf mit der Anzeige (loslassen im Grünen), Korbleger,
// die KI spielt weiter (Ballwechsel, Gegner greifen an), Spielstand ändert sich; Aufhören bringt dich zurück. Keine Fehler.
// Aufruf: node build-lycee.mjs && node tests/lycee-streetball.mjs   (BILDER=1 → Bildschirmfotos in SHOTS)
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1000, height: 640 } })).newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e && e.stack || e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'sb-' + n + '.png') }) : null);
const stand = () => L(() => LYCEE.streetball.lauf && LYCEE.streetball.lauf.stand());

await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.streetball && LYCEE.ia);
await page.waitForTimeout(1500);
// Spielpunkt am Korbfeld
await L(() => LYCEE.teleport({ x: 29, z: 18.2 }, Math.PI));
const spot = await L(() => { const i = LYCEE.ia.naechste(LYCEE.steuerung.pos); return i && i.tu; });
check('Spielpunkt „Streetball 3 gegen 3“ am Korbfeld', spot === 'streetball', spot);
await L(() => { window.__sb = null; LYCEE.streetballSpiel().then(() => { window.__sb = 'fertig'; }); });
await page.waitForSelector('.sb', { timeout: 60000 });
await page.waitForFunction(() => LYCEE.streetball.lauf && LYCEE.streetball.lauf.stand().zustand === 'spiel', null, { timeout: 60000 });
let s = await stand();
check('Anzeige: Stand 0:0, Wurfuhr, Knöpfe Wurf/Pass/Sprint', s.wir === 0 && s.die === 0 && !!(await page.$('.sb [data-k="wurf"]')) && /\d/.test(await page.textContent('.sb [data-t="uhr"]')), s);
check('Check: du hast den Ball, euer Angriff', s.ballBei === 'ich' && s.angriff === 0, s);
await bild('01-check');
// Der Test-Browser zeichnet nur wenige Bilder pro Sekunde – darum rechnet der Test das Spiel in festen Schritten (je 0,05 s)
// weiter, so wie es auf einem iPad mit 60 Bildern pro Sekunde laufen würde. bis(f): höchstens 8 s Spielzeit.
await L(() => { window.__bis = (f) => { for (let k = 0; k < 160; k++) { const l = LYCEE.streetball.lauf; if (!l || f(l.stand())) return; l.tick(0.05); } }; });
// Pass mit Q zur Mitspielerin/zum Mitspieler
await page.keyboard.press('KeyQ');
await L(() => window.__bis((x) => x.ballBei !== 'ich' && x.ballBei !== 'flug'));
s = await stand();
check('Pass (Q): Ball ist bei einer anderen Person', s.ballBei !== 'ich' && s.ballBei !== 'flug', s);
// „Hier!“: Ball fordern – die KI gibt zurück, wenn du frei bist
await page.keyboard.press('KeyQ');
await L(() => window.__bis((x) => x.ballBei === 'ich' || x.angriff === 1));
s = await stand();
console.log('  · nach „Hier!“', JSON.stringify(s));
// Bot im Browser: Wurf halten und im Grünen loslassen; nah am Korb tippen; sonst zum Korb laufen.
// Der Test-Browser zeichnet nur wenige Bilder pro Sekunde – darum rechnet der Bot das Spiel selbst in festen
// Schritten (je 0,05 s), so wie es auf einem iPad mit 60 Bildern pro Sekunde laufen würde.
await L(() => {
  const taste = (typ, code) => document.dispatchEvent(new KeyboardEvent(typ, { code, bubbles: true }));
  window.__bot = { wuerfe: 0, gruen: 0 };
  let halte = false, haltT = 0;
  const bot = () => {
    const l = LYCEE.streetball.lauf; if (!l) return;
    const st = l.stand(), ich = l.ich, inp = LYCEE.input.state;
    if (st.zustand === 'spiel' && st.ballBei === 'ich') {
      const d = Math.hypot(ich.p.x - 29, ich.p.z - 8.65);
      if (!halte && d < 2.0) { taste('keydown', 'KeyE'); taste('keyup', 'KeyE'); window.__bot.wuerfe++; inp.move.x = 0; inp.move.y = 0; }
      else if (!halte && d < 5.2) { inp.move.x = 0; inp.move.y = 0; taste('keydown', 'KeyE'); halte = true; haltT = 0; }
      else if (!halte) { inp.move.x = Math.max(-1, Math.min(1, (29 - ich.p.x) * 0.3)); inp.move.y = 1; }
      const fill = document.querySelector('.sb [data-t="fill"]');
      if (halte && ++haltT > 2 && fill && fill.classList.contains('ok')) { taste('keyup', 'KeyE'); halte = false; window.__bot.wuerfe++; window.__bot.gruen++; }
    } else { if (halte) { taste('keyup', 'KeyE'); halte = false; } inp.move.x = 0; inp.move.y = 0; }
  };
  window.__schritte = (n) => { for (let k = 0; k < n; k++) { const l = LYCEE.streetball.lauf; if (!l) return; bot(); l.tick(0.05); } };
});
let maxSumme = 0, angriffe = new Set(), ballBei = new Set();
for (let i = 0; i < 60; i++) {
  await L(() => window.__schritte(40));   // 2 s Spielzeit
  s = await stand(); if (!s) break;
  maxSumme = Math.max(maxSumme, s.wir + s.die); angriffe.add(s.angriff); ballBei.add(s.ballBei);
  if (i === 15) await bild('02-spiel');
  if (maxSumme >= 6 && angriffe.size === 2 && ballBei.size >= 4) break;
}
await L(() => { LYCEE.input.state.move.x = 0; LYCEE.input.state.move.y = 0; });
const bot = await L(() => window.__bot);
console.log('  · Stand', JSON.stringify(s), 'Bot', JSON.stringify(bot), 'Ball bei', [...ballBei].join(','));
check('Würfe mit der Anzeige (grün)', bot.gruen >= 1, bot);
check('Es fallen Körbe', maxSumme >= 2, maxSumme);
check('Beide Teams greifen an', angriffe.size === 2, [...angriffe]);
check('Ball wandert durch viele Hände', ballBei.size >= 4, [...ballBei]);
await page.click('.sb [data-k="weg"]');
await page.waitForFunction(() => window.__sb === 'fertig', null, { timeout: 30000 }).catch(() => {});
check('Aufhören: Spiel zu, Steuerung frei, Ergebnis gemerkt', !(await page.$('.sb')) && (await L(() => LYCEE.steuerung.frei && !LYCEE.steuerung.fremd && (LYCEE.zustand.merke.streetball || 0) >= 1)));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 4));
console.log(`lycee-streetball :: ${ok} ok, ${bad} Fehler`);
await browser.close();
process.exit(bad ? 1 : 0);
