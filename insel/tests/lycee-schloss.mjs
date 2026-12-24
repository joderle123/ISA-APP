// „Vier Schlösser“: mehrere Geräte spielen dieselbe Runde. Nur was auf dem eigenen Bildschirm steht, führt zur Lösung.
// Aufruf: DIST=<html> [PERSONEN=3] [STUFE=1] [BILDER=<Ordner/Vorsatz>] node tests/lycee-schloss.mjs
import { launch } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIST = process.env.DIST || join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'lycee.html'), N = Number(process.env.PERSONEN || 3), ST = Number(process.env.STUFE || 1), B = process.env.BILDER;
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) { ok++; console.log('  ✓ ' + n); } else { bad++; console.log('  ✗ ' + n + (i !== undefined ? ' → ' + JSON.stringify(i).slice(0, 300) : '')); } };
const browser = await launch(), fehler = [], P = [];
for (let i = 0; i < N; i++) { const p = await (await browser.newContext({ viewport: process.env.VP ? JSON.parse(process.env.VP) : { width: 1180, height: 820 } })).newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => fehler.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text().slice(0, 200)); });
  await p.goto('file://' + DIST + '?test&start=1&figur=1' + (process.env.STQ || '')); await p.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.training); await p.evaluate(() => { LYCEE.training.schloss(); }); P.push(p); }
const w = (p, x) => p.click('.tr [data-w="' + x + '"]'), z = (p) => p.evaluate(() => { const v = LYCEE.training.test().z; return JSON.parse(JSON.stringify(v || {})); }), bild = async (p, n) => { if (B) await p.screenshot({ path: B + n + '.png' }); };
const breit = async (p, n) => { const u = await p.evaluate(() => { const f = document.querySelector('.tr-feld'); return [f.scrollWidth - f.clientWidth, f.scrollHeight - f.clientHeight, [...f.querySelectorAll('button, .vs-regeln div, .vs-muss div')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent.slice(0, 30))]; }); if (u[0] > 2 || u[2].length) check('Breite passt: ' + n, false, u); if (u[1] > 2) console.log('  · ' + n + ' scrollt um ' + u[1] + ' px'); };
await bild(P[0], 'start'); await w(P[0], 'neu'); await w(P[0], 'n' + N); await w(P[0], 's' + ST); await bild(P[0], 'wahl'); await w(P[0], 'ok');
const code = await P[0].evaluate(() => document.querySelector('.vs-code').textContent); check('Code nennt Personen und Stufe', code.startsWith('' + N + ST) && code.length === 4, code); await bild(P[0], 'code'); await w(P[0], 'ok');
for (let i = 1; i < N; i++) { await w(P[i], 'mit'); if (i === 1) { for (const c of '9999') await w(P[i], 't' + c); check('Falsche Zahl wird abgelehnt', /gibt es nicht|n’existe|does not/.test(await P[i].textContent('.vs-pad p'))); } for (const c of code) await w(P[i], 't' + c); await w(P[i], i); }
for (const [i, p] of P.entries()) { if (!i) await bild(p, 'tipp'); await w(p, 2); await w(p, 'los'); }
for (let k = 0; k < 4; k++) {
  const S = await Promise.all(P.map(z)), wer = S.findIndex((x) => x.ich), p = P[wer], s = S[wer].s; check('Schloss ' + (k + 1) + ': genau eine Person sitzt am Schloss', S.filter((x) => x.ich).length === 1 && S.every((x) => x.k === k), S.map((x) => [x.k, x.ich]));
  if (k === 3) await P[0].waitForTimeout(3500);
  for (let i = 0; i < N; i++) { await breit(P[i], 'Schloss ' + (k + 1) + ' Platz ' + (i + 1)); if (i === wer || i === (wer + 1) % N) await bild(P[i], 's' + (k + 1) + (i === wer ? '-am' : '-hilft')); }
  if (k === 0) { for (const i of s.zeichen.map((_, i) => i).filter((i) => !s.loesung.includes(i)).slice(0, 3)) await w(p, i); await w(p, 'pruef'); check('Falsch: kurz warten', !!(await p.$('.vs-warte'))); await p.waitForFunction(() => !document.querySelector('.vs-warte'), null, { timeout: 60000 }); for (const i of s.loesung) await w(p, i); }
  if (k === 1) for (let i = 0; i < s.start.length; i++) if (s.start[i] !== s.loesung[i]) await w(p, i);
  if (k === 2) await w(p, s.loesung);
  if (k === 3) for (const c of s.loesung) await w(p, 'z' + c);
  await w(p, 'pruef'); await p.waitForSelector('.vs-code.gruen'); const zahl = await p.evaluate(() => document.querySelector('.vs-code').textContent); if (!k) await bild(p, 'offen'); await w(p, 'ok');
  for (let i = 0; i < N; i++) if (i !== wer) { await w(P[i], 'zahl'); if (!k && i === (wer + 1) % N) await bild(P[i], 'pad'); for (const c of zahl) await w(P[i], 't' + c); }
}
for (const [i, p] of P.entries()) { await p.waitForSelector('.vs-ende'); if (!i) await bild(p, 'ende'); await breit(p, 'Ende'); }
const m = await P[0].evaluate(() => LYCEE.zustand.merke.tr.schloss); check('Bestzeit gemerkt, keine Jetons', m && m.n === 1 && m.best[N + '-' + ST] > 0 && (await P[0].evaluate(() => LYCEE.zustand.jetons || 0)) === 0, m);
await w(P[0], 'wechsel'); await bild(P[0], 'wechsel'); await w(P[0], 'nochmal'); check('Zurück am Anfang', !!(await P[0].$('[data-w="neu"]'))); await P[0].click('.tr-zu'); check('Schließen gibt die Steuerung frei', await P[0].evaluate(() => !document.querySelector('.tr') && LYCEE.steuerung.frei));
check('Keine Fehler', !fehler.length, fehler.slice(0, 3)); console.log('lycee-schloss :: ' + ok + ' ok, ' + bad + ' Fehler'); await browser.close(); process.exit(bad ? 1 : 0);
