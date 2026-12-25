// „Unser Hof“ (hofbau.js) und Springen: bauen mit Jetons, jedes Gerät einmal benutzen. DIST=<abs html> node tests/lycee-hof.mjs
import { createRequire } from 'node:module';
let chromium; try { ({ chromium } = await import('playwright')); } catch (e) { ({ chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright')); }
const DATEI = process.env.DIST || new URL('../dist/lycee.html', import.meta.url).pathname; let gut = 0, rot = 0;
const ok = (b, t) => { if (b) { gut++; console.log('✓ ' + t); } else { rot++; console.log('✗ ' + t); } };
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 900, height: 620 }, hasTouch: true })).newPage(), fehler = []; page.on('pageerror', (e) => fehler.push(String(e.stack || e)));
await page.goto('file://' + DATEI + '?test&start=1&figur=1&q=low&monat=5'); await page.waitForFunction(() => window.LYCEE && LYCEE.zustand && LYCEE.ia && LYCEE.hofbau, null, { timeout: 120000 }); await page.waitForTimeout(1200);
const L = (f, a) => page.evaluate(f, a);
await L(() => { LYCEE.schritte.ende(false); LYCEE.ui.ebeneZu(); const s = LYCEE.steuerung, u = s.update, h = LYCEE.hofbau, t = h.tick; s.teleport(4, 10, 0); s.update = () => {}; h.tick = () => {};
  window.S = (n, f) => { for (let i = 0; i < n; i++) { LYCEE.input.state.jump = false; if (f) f(i); u(1 / 60); t.call(h, 1 / 60); LYCEE.input.state.jump = false; } }; });
// Springen
const sp = await L(() => { const s = LYCEE.steuerung, I = LYCEE.input.state; const max = (l) => { let m = 0; S(120, (i) => { if (l.includes(i)) I.jump = true; m = Math.max(m, s.pos.y); }); return m; }; return [max([0]), max([0, 20]), s.pos.y]; });
ok(sp[0] > 0.9 && sp[0] < 1.2, 'einfacher Sprung ' + sp[0].toFixed(2) + ' m'); ok(sp[1] > 1.6 && sp[1] < 2.2, 'Doppelsprung ' + sp[1].toFixed(2) + ' m'); ok(sp[2] === 0, 'landet auf dem Boden');
// Bauen
await L(() => { LYCEE.zustand.jetons = 5; LYCEE.zustand.merke.hofbau = []; LYCEE.ui.onHof(); });
ok(await L(() => document.querySelectorAll('.hb-karte').length) === 6, 'Tafel zeigt sechs Bauwerke');
await L(() => document.querySelector('[data-b="tanz"]').click()); ok(await L(() => LYCEE.zustand.jetons === 5 && !LYCEE.zustand.merke.hofbau.length && !!document.querySelector('.hb-karte')), 'zu wenig Jetons: nichts gekauft, Tafel bleibt offen');
await L(() => { LYCEE.zustand.jetons = 40; document.querySelector('[data-b="seil"]').click(); }); ok(await L(() => LYCEE.zustand.jetons === 40), 'Seilbahn erst nach dem Parkour');
await L(() => document.querySelector('[data-b="ball"]').click()); await L(() => S(240)); await page.waitForTimeout(200);
ok(await L(() => LYCEE.zustand.jetons === 36 && LYCEE.zustand.merke.hofbau[0] === 'ball' && !LYCEE.hofbau.film() && LYCEE.steuerung.frei && !LYCEE.steuerung.kameraAus), 'Riesenball gebaut, 4 Jetons weniger, Steuerung frei');
await L(() => { LYCEE.zustand.merke.hofbau = ['ball', 'tanz', 'tramp', 'parkour', 'seil', 'feuer']; LYCEE.hofbau.alles(); LYCEE.zustand.jetons = 7; });
// Ball
ok(await L(() => { const s = LYCEE.steuerung, b = LYCEE.hofbau.ball(), I = LYCEE.input.state; s.teleport(b.p.x, b.p.z - 3, 0); const z = b.p.z; I.move.y = 1; S(200, () => { s.cam.yaw = Math.atan2(b.p.x - s.pos.x, b.p.z - s.pos.z); }); I.move.y = 0; S(60); return Math.hypot(b.p.z - z, b.p.x - 2.6) > 1.5 && b.p.y > 0.9; }), 'Riesenball rollt weg');
// Trampolin
const tr = await L(() => { const s = LYCEE.steuerung, I = LYCEE.input.state, L = s.sprung; s.teleport(-41.3, 30.2, 0); s.pos.y = 0.62; let h = 0, n = 0; S(600, (i) => { if (i === 3 || (L.luft && L.vy < 0 && s.pos.y < 1.3 && !(L.puffer > 0)) || (L.luft && L.vy > 0 && i % 9 === 0)) I.jump = true; h = Math.max(h, s.pos.y); n = Math.max(n, LYCEE.hofbau.stand().tr.serie); }); return [h, n]; });
ok(tr[0] > 4 && tr[0] < 6, 'Trampolin: ' + tr[0].toFixed(1) + ' m hoch'); ok(tr[1] >= 3, tr[1] + ' Saltos am Stück');
// Tanz
await L(() => { LYCEE.steuerung.teleport(-29.5, 22, 0); LYCEE.steuerung.emoteBis = 0; S(30); LYCEE.hofbau.musik(); S(120); }); ok(await L(() => LYCEE.hofbau.musikAn && LYCEE.steuerung.emote === 'Tanzen'), 'Musik an, Figur tanzt mit'); await L(() => LYCEE.hofbau.musik()); ok(await L(() => !LYCEE.hofbau.musikAn), 'Musik aus');
// Parkour (rennend, ein geübter Lauf)
const pk = await L(() => { const K = [[43.2, 29.6, 1.9, 1.7, .6], [42.4, 26.9, 1.6, 1.5, 1.15], [42.6, 23.7, .5, 3, 1.4], [43.5, 20.5, 1.5, 1.4, 1.95], [42.4, 18.2, .85, .85, 2.25], [43.5, 16.1, .85, .85, 2.55], [43.3, 12, 3, 3.2, 3.1]], s = LYCEE.steuerung, I = LYCEE.input.state, P = s.pos, G = s.sprung;
  s.teleport(43.2, 32.4, Math.PI); let k = 0; I.run = true; S(900, () => { const q = K[Math.min(k, 6)], dx = q[0] - P.x, dz = q[1] - P.z, d = Math.hypot(dx, dz), auf = G.luft ? -1 : K.findIndex((e) => Math.abs(P.y - e[4]) < .06 && Math.abs(P.x - e[0]) < e[2] / 2 + .2 && Math.abs(P.z - e[1]) < e[3] / 2 + .2); if (auf >= k) k = auf + 1;
    const rand = k ? P.z - (K[k - 1][1] - K[k - 1][3] / 2) : 0; s.cam.yaw = k && !G.luft && rand > 0.35 ? Math.atan2((K[k - 1][0] - P.x) * 1.5, -1) : Math.atan2(dx, dz); I.move.y = d > 0.25 ? 1 : 0;
    if (!G.luft && k < 7 && (k ? rand < 0.3 : d < 2.2)) I.jump = true; if (G.luft && G.n < 2 && G.vy < 0.6 && k && k < 7 && d > 0.7) I.jump = true; }); I.move.y = 0; I.run = false; return [k, LYCEE.zustand.merke.parkourZeit]; });
ok(pk[0] === 7 && pk[1] > 4 && pk[1] < 12, 'Parkour bis auf den Turm in ' + pk[1] + ' s');
// Seilbahn
ok(await L(() => { const s = LYCEE.steuerung; s.teleport(44.2, 12, 0); s.pos.y = 3.1; S(5); s.pos.x = 44.9; s.pos.z = 11.4; S(40); const f = s.seil; S(400); return f && !s.seil && s.pos.y === 0 && s.pos.z > 28; }), 'Seilbahn fährt zum Start und setzt ab');
// Feuerwerk, Leute gehen zurück
ok(await L(async () => { LYCEE.steuerung.teleport(19.5, 28.8, 0); LYCEE.hofbau.zuenden(); S(300); const f = LYCEE.hofbau.stand().fw.n > 4; S(500); return f && LYCEE.hofbau.stand().fw.t < 0; }), 'Feuerwerk läuft und endet');
ok(await L(() => LYCEE.zustand.jetons) === 7, 'Geräte geben keine Jetons');
// Laternen: eine je geschafftes Kapitel, feste Plätze, auf dem Hof steigen neue auf
ok(await L(() => { const Z = LYCEE.zustand, l = LYCEE.laternen; const vor = l.zahl; Z.merke.km = Z.merke.km || {}; Z.merke.km.fertig = { ...(Z.merke.km.fertig || {}), 'KP05-1': {}, 'TEST-MA3': {} }; l.abgleich(); const a = l.zahl === vor + 2 && l.neue().length === 2, p = Z.merke.laternen.indexOf('KP05-1'); LYCEE.steuerung.teleport(-6, 10, 0); for (let i = 0; i < 400; i++) l.tick(1 / 60);
  const j = l.je(); Z.merke.km.fertig = { 'KP01-1': {}, ...Z.merke.km.fertig }; l.abgleich(); return a && !l.neue().some((x) => x.i === p) && Z.merke.laternen.indexOf('KP05-1') === p && j[0].n >= 1 && j[2].n >= 1; }), 'Laternen: eine je Kapitel, feste Plätze');
ok(!fehler.length, 'keine Seitenfehler ' + fehler.slice(0, 2).join(' | '));
console.log(gut + ' ok, ' + rot + ' rot'); await browser.close(); process.exit(rot ? 1 : 0);
