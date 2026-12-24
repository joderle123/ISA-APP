// Test: Darts im Pausenraum (Auftrag Dez. 2026). Wertung der Scheibe (Bull, 25, Triple, Doppel, einfach, daneben),
// Spielpunkt an der Wurflinie, 301: drei Pfeile, Rest sinkt, dann wirft die Gegnerin/der Gegner, dann wieder du.
// Aufhören bringt dich zurück. Keine Fehler. Aufruf: node build-lycee.mjs && node tests/lycee-darts.mjs
import { launch, SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dartWert } from '../src/lycee/darts.js';

const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html');
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
const tabelle = [[0, 0, 'Bull 50'], [0, 0.012, '25'], [0, 0.103, 'Triple 20'], [0, 0.166, 'Doppel 20'], [0, 0.13, '20'], [0.13, 0, '6'], [0, -0.13, '3'], [-0.13, 0, '11'], [0, 0.2, 'Rand'], [0, 0.3, 'Daneben']];
check('Wertung der Scheibe stimmt (10 Stellen)', tabelle.every(([u, v, e]) => dartWert(u, v).text === e));
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1000, height: 640 } })).newPage();
page.setDefaultTimeout(240000);
const fehler = [];
page.on('pageerror', (e) => fehler.push(String(e && e.stack || e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const L = (f, a) => page.evaluate(f, a);
const bild = (n) => (process.env.BILDER ? page.screenshot({ path: join(process.env.SHOTS || SHOTS, 'darts-' + n + '.png') }) : null);
await page.goto('file://' + DIST + '?test&start=1&figur=1');
await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.darts && LYCEE.ia);
// Die Einführung für neue Figuren gehört nicht zu diesem Test: abwarten und schließen
await page.waitForSelector('[data-art="einf"] [data-e="weg"]', { timeout: 20000 }).then((k) => k.click()).catch(() => {});
await page.waitForTimeout(1500);
await L(() => LYCEE.teleport({ x: 9.3, z: -11.2 }, Math.PI));
check('Spielpunkt „🎯 Darts: 301“ an der Wurflinie', (await L(() => { const i = LYCEE.ia.naechste(LYCEE.steuerung.pos); return i && i.tu; })) === 'darts');
check('Scheibe hängt an der Wand', await L(() => !!LYCEE.scene.getObjectByName('dartscheibe')));
await L(() => { window.__dt = null; LYCEE.dartsSpiel({ id: 'dario', name: 'Dario' }).then((r) => { window.__dt = r || 'leer'; }); });
await page.waitForSelector('.dt');
const st = () => L(() => LYCEE.darts.lauf && LYCEE.darts.lauf.stand());
check('Anzeige: 301 : 301, du fängst an', (await page.textContent('.dt [data-t="ich"]')) === '301' && (await st()).dran === 0);
await bild('01-zielen');
for (let i = 0; i < 3; i++) {
  await L(() => { const z = LYCEE.darts.lauf.ziel; z.u = 0; z.v = 0.103; });   // Triple 20 anvisieren
  await page.keyboard.press('KeyE');
  await page.waitForFunction((n) => { const s = LYCEE.darts.lauf.stand(); return !s.flug && (s.wurf > n || s.dran === 1); }, i, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(300);
}
const rest1 = +(await page.textContent('.dt [data-t="ich"]'));
check('Drei Pfeile geworfen, dein Rest ist kleiner', rest1 < 301, rest1);
await bild('02-drei');
// Gegnerzug: der Test-Browser zeichnet nur wenige Bilder pro Sekunde – darum das Spiel in festen Schritten rechnen
// (der Wechsel zwischen den Runden läuft über einen kurzen Timer, darum dazwischen kurz warten)
for (let i = 0; i < 60; i++) {
  const x = await st(); if (x.dran === 0 && x.er < 301) break;
  await L(() => { for (let k = 0; k < 40; k++) { const l = LYCEE.darts.lauf; if (!l) return; l.tick(0.05); } });
  await page.waitForTimeout(400);
}
const s2 = await st();
check('Gegner hat geworfen, du bist wieder dran', s2.dran === 0 && s2.er < 301, s2);
await page.click('.dt [data-k="weg"]');
await page.waitForFunction(() => window.__dt, null, { timeout: 30000 }).catch(() => {});
check('Aufhören: zurück, Steuerung frei', !(await page.$('.dt')) && (await L(() => LYCEE.steuerung.frei && !LYCEE.steuerung.kameraAus)));
check('Keine Fehler', fehler.length === 0, fehler.slice(0, 4));
console.log(`lycee-darts :: ${ok} ok, ${bad} Fehler`);
await browser.close();
process.exit(bad ? 1 : 0);
