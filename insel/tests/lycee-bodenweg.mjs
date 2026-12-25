// „Boden weg!“: Fragen gültig, Runde spielbar (richtig, falsch, ohne Uhr), Jetons nur fürs Lernen, Welt danach wie vorher.
// Aufruf: DIST=… node tests/lycee-bodenweg.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
import { buildSync } from 'esbuild';
import { pathToFileURL } from 'url';
import path from 'path'; import os from 'os';
const DIST = process.env.DIST || path.resolve('dist/lycee.html'); let ok = 0, rot = 0;
const pruefe = (n, b, x = '') => { if (b) ok++; else rot++; console.log((b ? '✓ ' : '✗ ') + n + (b ? '' : ' ' + JSON.stringify(x))); };
const aus = path.join(os.tmpdir(), 'bw-fragen.mjs'); buildSync({ entryPoints: ['src/lycee/bodenweg-fragen.js'], bundle: true, format: 'esm', platform: 'node', outfile: aus, loader: { '.webp': 'dataurl', '.jpg': 'dataurl', '.png': 'dataurl', '.json': 'json' }, logLevel: 'error' });
const F = await import(pathToFileURL(aus));
{ const fehl = [], wenig = []; let z = 0;
  for (const f of F.FAECHER_BW) for (const t of f.themen) for (let r = 0; r < 6; r++) { const l = F.fragenBW(t.code, 8); if (l.length < 8) wenig.push(t.code + ':' + l.length);
    for (const q of [...l, ...l.map(F.nochmalBW)]) { z++; if (!(q.richtig >= 0 && q.richtig < q.antworten.length) || new Set(q.antworten).size !== q.antworten.length || /[<>]|undefined|NaN/.test(q.frage + q.antworten.join('')) && !/ [<>] |^[<>=]$/.test(q.antworten.join(' ') + q.frage) || !q.warum || F.zeitBW(q) < 11) fehl.push([t.code, q]); } }
  pruefe('Fragen gültig (' + z + ')', !fehl.length, fehl.slice(0, 3)); pruefe('jedes Thema hat 8 Fragen', !wenig.length, [...new Set(wenig)]); }
{ const q = (i) => ({ frage: 'F' + i, hinweis: '', antworten: ['a', 'b'], richtig: 0, warum: '' }), l = F.merkeAlte([q(1), q(2)], [{ f: q(1), ok: true }, { f: q(3), ok: false }]); pruefe('Gedächtnis: gelöst raus, falsch rein', l.map((x) => x.frage).join() === 'F2,F3', l);
  const m = F.mitAlten([...Array(8)].map((_, i) => q(10 + i)), l); pruefe('alte Fragen kommen wieder, Runde bleibt bei 8', m.length === 8 && m.filter((x) => x.alt).length === 2 && !m[0].alt, m);
  const g = F.meineFragen({ A: l, B: [q(7)] }); pruefe('Meine Fragen: aus allen Themen, mit Herkunft', g.length === 3 && g.filter((x) => x.von === 'A').length === 2, g);
  const e = F.ausPaket({ eigen: true, aufgaben: [{ frage: 'x < y?', antworten: ['ja', 'nein', 'egal'], richtig: 1, erklaerung: '<b>' }] }); pruefe('eigene Aufgaben: Lösung bleibt richtig, Text entschärft', e[0].antworten[e[0].richtig] === 'nein' && e[0].warum === '&lt;b&gt;', e); }
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1024, height: 700 } }); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
await p.goto(pathToFileURL(DIST) + '?test&start=1&figur=1&q=low'); await p.waitForFunction(() => window.LYCEE && LYCEE.bodenweg && LYCEE.zustand && LYCEE.steuerung.figur, null, { timeout: 120000 }); await p.waitForTimeout(2500);
await p.evaluate(() => { try { LYCEE.schritte.ende(false); } catch (e) { /* egal */ }
  const s = LYCEE.steuerung, u = s.update, B = LYCEE.bodenweg, t = B.tick; s.update = () => {}; B.tick = () => {}; window.S = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(); u(1 / 60); t(1 / 60); } };
  window.lauf = (gut) => { const A = B.stand(), I = LYCEE.input.state, i = gut ? A.f.richtig : (A.f.richtig + 1) % A.f.antworten.length; let n = 0; while (A.phase === 'frage' && n++ < 3000) S(1, () => { const dx = B.plattenX(i) - s.pos.x, dz = B.TZ - s.pos.z, d = Math.hypot(dx, dz); I.run = true; I.move.x = d > 0.3 ? dx / d : 0; I.move.y = d > 0.3 ? -dz / d : 0; }); I.move.x = I.move.y = 0; return A.ok; };
  window.weiter = () => { const A = B.stand(); let n = 0; while (B.stand() && A.phase !== 'frage' && n++ < 2000) S(1); return !!B.stand(); }; });
const start = async (uhr) => { await p.evaluate(() => { LYCEE.ui.ebeneZu(); LYCEE.bodenweg.start(); }); await p.click('[data-f="ma"]'); await p.click('[data-c="TEST-MA2"]'); await p.click('[data-u="' + (uhr ? 1 : 0) + '"]'); await p.click('.bw-los'); await p.waitForFunction(() => LYCEE.bodenweg.stand()); };
const vor = await p.evaluate(() => LYCEE.zustand.jetons || 0); await start(true);
const r1 = await p.evaluate(() => { const o = []; weiter(); o.push(lauf(true)); S(80); o.push(LYCEE.steuerung.pos.y > 24.9); weiter(); const v = LYCEE.bodenweg.stand().schlange.length; o.push(lauf(false)); S(60); o.push(LYCEE.steuerung.pos.y < 24, LYCEE.bodenweg.stand().schlange.length === v + 1); weiter(); S(60); o.push(LYCEE.steuerung.pos.y > 24.9); while (weiter()) lauf(true); return o; });
pruefe('richtig: man bleibt oben', r1[0] === true && r1[1], r1); pruefe('falsch: man fällt', r1[2] === false && r1[3], r1); pruefe('falsche Frage kommt noch einmal', r1[4], r1); pruefe('danach wieder oben', r1[5], r1);
const e = await p.evaluate(() => ({ t: (document.querySelector('.ly-k-bw') || {}).textContent || '', j: LYCEE.zustand.jetons, M: LYCEE.zustand.merke.bodenweg, y: LYCEE.steuerung.pos.y, hud: !!document.querySelector('.bw-hud'), k: LYCEE.steuerung.kameraAus, pod: LYCEE.steuerung.podeste.filter((o) => o.y1 > 20).length, quiz: LYCEE.statisten ? LYCEE.statisten.filter((x) => x.quiz).length : 0 }));
pruefe('Ergebnis zeigt 7 von 8 und Rekord gespeichert', /7/.test(e.t) && e.M.best['TEST-MA2'] > 0, e); pruefe('Jetons fürs Lernen (+2)', e.j === vor + 2, [vor, e.j]); pruefe('Welt danach wie vorher', e.y < 0.5 && !e.hud && !e.k && !e.pod && !e.quiz, e);
await start(false); const r2 = await p.evaluate(() => { weiter(); S(2400); const w = LYCEE.bodenweg.stand().phase; const o = lauf(true); return [w, o]; }); pruefe('ohne Uhr: wartet, bis man stehen bleibt', r2[0] === 'frage' && r2[1] === true, r2);
await p.click('.bw-raus'); pruefe('Beenden geht jederzeit', await p.evaluate(() => !LYCEE.bodenweg.stand() && !document.querySelector('.bw-hud') && LYCEE.steuerung.pos.y < 0.5));
// zu zweit am selben Gerät: links immer richtig, rechts immer falsch
await p.evaluate(() => { LYCEE.ui.ebeneZu(); LYCEE.bodenweg.start(); }); await p.click('[data-d="1"]'); await p.click('.bw-los'); await p.waitForTimeout(300);
const d = await p.evaluate(() => { const B = LYCEE.bodenweg; let n = 0, gefallen = 0, oben = 0; while (B.stand() && n++ < 60000) { const A = B.stand(); if (A.phase === 'frage' && A.duo.wahl[0] === null && A.t > 0.3) { const r = A.f.richtig, k = (q, i) => document.querySelectorAll('.bw-seite.s' + q + ' button')[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); k(0, r); k(1, (r + 1) % A.f.antworten.length); } S(1); if (B.stand() && B.stand().duo.n.p.y < 24) gefallen++; } return { gefallen, t: document.querySelector('.ly-k-bw').textContent, frei: LYCEE.steuerung.frei, fern: LYCEE.steuerung.fern, liste: document.querySelectorAll('.bw-liste li').length }; });
pruefe('zu zweit: links gewinnt 800 : 0, rechts fällt, Fehler stehen in der Liste', /Links gewinnt/.test(d.t) && /800 : 0/.test(d.t) && d.gefallen > 30 && d.liste >= 6, d); pruefe('zu zweit: danach läuft man wieder selbst', d.frei && !d.fern, d);
pruefe('keine Seitenfehler', !fehler.length, fehler.slice(0, 3)); await b.close(); console.log(ok + ' grün, ' + rot + ' rot'); process.exit(rot ? 1 : 0);
