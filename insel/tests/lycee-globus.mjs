// „Wo ist das?“: Thema wählen, Nadel setzen, Auswertung, Tipp, Ergebnis, zu zweit
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
let ok = 0, rot = 0; const pruefe = (n, x, z) => { if (x) { ok++; console.log('✓ ' + n); } else { rot++; console.log('✗ ' + n, JSON.stringify(z)); } };
const DIST = process.env.DIST || new URL('../dist/lycee.html', import.meta.url).pathname, VP = { width: +(process.env.B || 1180), height: +(process.env.H || 820) };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: VP }); p.setDefaultTimeout(30000); const fehler = []; p.on('pageerror', (e) => fehler.push(String(e)));
if (process.env.TEIL === '2') await p.emulateMedia({ reducedMotion: 'reduce' });
await p.goto(pathToFileURL(DIST) + '?test&start=1&figur=1&q=low'); await p.waitForFunction(() => window.LYCEE && LYCEE.ia && LYCEE.zustand && LYCEE.steuerung.figur, null, { timeout: 120000 }); await p.waitForTimeout(1500);
const bild = async (n) => { if (process.env.BILD) await p.screenshot({ path: process.env.BILD + n + '.png' }); }, K = (f, a) => p.evaluate(f, a), T = () => K(() => document.querySelector('.gl-seite').innerText);
pruefe('Platz am Globus frei', await K(() => { const e = LYCEE.ia.liste.find((i) => i.tu === 'globus'), q = LYCEE.steuerung.loese(e.x, e.z), a = Array.isArray(q) ? q : [q.x, q.z]; return Math.hypot(a[0] - e.x, a[1] - e.z) < 1; }));
await K(() => { LYCEE.schritte.ende(false); const e = LYCEE.ia.liste.find((i) => i.tu === 'globus'); LYCEE.steuerung.teleport(e.x, e.z, Math.PI); LYCEE.ia.tu(e); }); await p.waitForSelector('.gl-themen'); await p.waitForTimeout(1200); await bild(0);
const TEIL = process.env.TEIL || '';   // TEIL=1 allein und zu zweit, TEIL=2 Duell per Code
if (TEIL !== '2') {
pruefe('sieben Themen', await p.locator('.gl-themen button').count() === 7);
pruefe('nichts ragt heraus', await K(() => { const r = document.querySelector('.ly-k-globus').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.top >= -1; }));
{ const ms = await K(() => { const G = document.querySelector('.ly-k-globus').__gl, a = performance.now(); for (let i = 0; i < 10; i++) G.male(); return (performance.now() - a) / 10; }); console.log('  ein Bild: ' + ms.toFixed(1) + ' ms'); }
await p.click('[data-t="2"]'); await p.waitForTimeout(2500); await bild(1); pruefe('Hier-Knopf erst nach Nadel', await K(() => document.querySelector('[data-a="hier"]').disabled));
const r = await K(() => { const r = document.querySelector('.gl-welt canvas').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
await p.mouse.click(r[0] + 20, r[1] + 10); await p.waitForTimeout(500); pruefe('Tippen setzt die Nadel', !(await K(() => document.querySelector('[data-a="hier"]').disabled)));
const runde = async (genau, tipp) => { if (tipp) await p.click('[data-a="tipp"]'); await K((g) => { const G = document.querySelector('.ly-k-globus').__gl, o = G.o; G.setze(g ? o.p : [o.p[0] + (o.p[0] > 0 ? -7 : 7), o.p[1] + 5]); }, genau); await p.click('[data-a="hier"]'); await p.waitForSelector('[data-a="weiter"]', { timeout: 60000 }); };
await runde(false); await p.waitForTimeout(600); await bild(2); pruefe('Kilometer gezeigt', /\d km daneben/.test(await T()), await T()); await p.click('[data-a="weiter"]');
await runde(true); pruefe('Treffer', /Treffer!/.test(await T())); await bild(3); await p.click('[data-a="weiter"]');
await runde(true, true); pruefe('mit Tipp höchstens zwei Sterne', (await p.locator('.gl-seite > .gl-st i.an').count()) === 2); await p.click('[data-a="weiter"]');
await runde(true); await p.click('[data-a="weiter"]'); await runde(true); await p.click('[data-a="weiter"]'); await p.waitForTimeout(500); await bild(4);
const m = await K(() => JSON.parse(JSON.stringify(LYCEE.zustand.merke.globus))); pruefe('Ergebnis gemerkt', m.runden === 1 && m.best.europa >= 11 && Object.values(m.kenn).includes(1), m); pruefe('1 Jeton für 7 bis 11 Sterne, 2 ab 12', await K(() => LYCEE.zustand.jetons === (LYCEE.zustand.merke.globus.best.europa >= 12 ? 2 : 1)));
await p.click('[data-a="menue"]'); await p.click('[data-wer="1"]'); await p.click('[data-t="4"]'); await p.waitForTimeout(500);
await K(() => { const G = document.querySelector('.ly-k-globus').__gl; G.setze(G.o.p); }); await p.click('[data-a="hier"]'); pruefe('jetzt setzt Rot', /Rot setzt/.test(await T()), await T());
await K(() => { const G = document.querySelector('.ly-k-globus').__gl; G.setze([G.o.p[0] * 0.5 + 10, G.o.p[1] - 25]); }); await p.click('[data-a="hier"]'); await p.waitForSelector('[data-a="weiter"]', { timeout: 60000 }); await p.waitForTimeout(700); await bild(5);
pruefe('Blau bekommt den Punkt', /Blau 1/.test(await T()) && /Blau ist näher/.test(await T()), await T());
pruefe('Knöpfe sichtbar', await K(() => { const r = document.querySelector('[data-a="weiter"]').getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth; }));
}
if (TEIL !== '1') { const tipp = (s) => K((x) => { const e = document.querySelector(x); if (!e || e.disabled) throw new Error('fehlt ' + x); e.click(); }, s);
  const satz = async (f) => { const l = []; for (let i = 0; i < 5; i++) { l.push(await K((g) => { const G = document.querySelector('.ly-k-globus').__gl, o = G.o; G.setze([Math.max(-80, o.p[0] - (g ? 0 : 12)), o.p[1] + (g ? 0 : 14)]); return o.id; }, f(i))); await tipp('[data-a="hier"]'); await p.waitForSelector('[data-a="weiter"]', { timeout: 40000 }); await tipp('[data-a="weiter"]'); await p.waitForTimeout(150); } return l; };
  await K(() => { const G = document.querySelector('.ly-k-globus').__gl; G.zumMenue(); }); await tipp('[data-wer="2"]'); await bild(6); await tipp('[data-t="3"]'); await p.waitForTimeout(300); pruefe('Code-Runde ohne Tipp', !(await p.locator('[data-a="tipp"]').count())); const a = await satz((i) => i === 0); await bild(7); const code = await K(() => document.querySelector('.gl-meincode').textContent); pruefe('Code entsteht', /^[A-Z2-9]{5}-[A-Z2-9]{5}$/.test(code), code);
  await tipp('[data-a="menue"]'); await p.fill('.gl-code input', code.slice(0, 9) + (code[9] === 'A' ? 'B' : 'A') + code.slice(10)); await tipp('.gl-code button'); pruefe('Tippfehler wird bemerkt', /stimmt nicht/.test(await T()), await T()); await p.fill('.gl-code input', code.toLowerCase().replace('-', ' ')); await tipp('.gl-code button'); await p.waitForTimeout(300); const b2 = await satz((i) => i < 3); await bild(8);
  pruefe('Dieselben Orte in derselben Reihenfolge', a.join() === b2.join(), [a, b2]); pruefe('Wertung: zweimal näher, dreimal gleich', /Du gewinnst/.test(await T()) && /5 : 3/.test(await T()), await T()); pruefe('Code steht im Bild', await K(() => { const r = document.querySelector('.gl-meincode').getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight; })); }
await p.click('.ly-k-globus .ly-zu'); await p.waitForTimeout(500); pruefe('Schließen, danach frei', await K(() => !document.querySelector('.ly-k-globus') && LYCEE.steuerung.frei)); pruefe('keine Seitenfehler', !fehler.length, fehler.slice(0, 3)); await b.close(); console.log(ok + ' grün, ' + rot + ' rot'); process.exit(rot ? 1 : 0);
