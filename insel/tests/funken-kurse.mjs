// Test: echte Kurse im Funkenreich (src/funken/kursmaschine.js + Kurs-Paket funken-kurse.js).
// Prüft: Paket lädt erst bei Bedarf, eigene Kapitel (Mobbing, Mut) laufen ganz durch (alle Teile, Check, Blatt),
// Thema gilt erst als gelernt, wenn alle Kapitel durch sind ('teil' → 'fertig'), Fortschritt 0–1, Speicher funken.kurse.v1,
// Stände aus Annexe Junglinster (lycee.stand) zählen mit, Prüfungs-Training öffnet und pausiert, Tasten erreichen das Spiel nicht.
// Aufruf: node tests/funken-kurse.mjs   · BILDER=1 → Bildschirmfotos (iPad quer und Handy quer) nach SHOTS
import { SHOTS } from './lib.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { baueKurspaket } from '../tools/funken/kurspaket-bau.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');

const HIER = dirname(fileURLToPath(import.meta.url));
const AUS = process.env.FK_OUT || join(tmpdir(), 'funken-kurse-pruefstand');
mkdirSync(AUS, { recursive: true });
const EINSTIEG = `import { createKursmaschine, THEMA_KURSE } from ${JSON.stringify(join(HIER, '..', 'src', 'funken', 'kursmaschine.js'))};
window.__tasten = 0; window.addEventListener('keydown', () => { window.__tasten++; });
const lohn = []; const auf = []; const zu = [];
const M = createKursmaschine({ name: () => 'Test', lohn: (n, w) => lohn.push([n, w]), beimAuf: (c) => auf.push(c), beimZu: (c, r) => zu.push([c, r]) });
window.FK = { M, lohn, auf, zu, THEMA_KURSE };`;
await build({ stdin: { contents: EINSTIEG, resolveDir: HIER, loader: 'js' }, bundle: true, format: 'iife', outfile: join(AUS, 'fk.js'), logLevel: 'error' });
const { mb } = await baueKurspaket(AUS);
writeFileSync(join(AUS, 'index.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;background:#20283a;color:#fff;font-family:system-ui}</style><body><p>Spielwelt</p><script src="fk.js"></script>');

let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log('  ✓ ' + name); } else { bad++; console.log('  ✗ ' + name + (info !== undefined ? '  → ' + JSON.stringify(info).slice(0, 300) : '')); } };
check('Kurs-Paket gebaut (' + mb.toFixed(1) + ' MB)', mb > 1 && mb < 12);

const browser = await chromium.launch();
async function seite(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage(); page.setDefaultTimeout(60000);
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  await page.goto('file://' + join(AUS, 'index.html'));
  await page.waitForFunction(() => window.FK);
  await page.evaluate(() => { window.__kursSchnell = true; });
  return { ctx, page, fehler, L: (f, a) => page.evaluate(f, a) };
}

// ein Schritt im Kurs-Fenster (wie tests/lycee-kompass.mjs)
const SCHRITT = () => {
  const s = document.querySelector('.kr-buehne .kr-seite'); if (!s) return 'leer';
  const ueber = document.querySelector('.kr-ueber'); if (ueber) { const b = ueber.querySelector('[data-e="ok"], [data-u="zu"], [data-f="1"]'); if (b) { b.click(); return 'ueber'; } }
  const frei = (b) => b && !b.disabled && !b.classList.contains('zu');
  const klick = (b, n) => { b.click(); return n; };
  if (s.querySelector('.kr-blatt')) { const img = s.querySelector('.kr-blatt img'); const f = s.querySelector('[data-w="fertig"]'); return img && img.complete && f ? klick(f, 'blatt') : 'warten'; }
  if (s.querySelector('.ab-teile')) {
    const h = s.querySelector('.kr-hero [data-w^="t"]'); if (h) return klick(h, 'teil');
    const sch = s.querySelector('.ab-teile [data-w="schluss"]:not(.zu)'); if (sch && !window.__kpFertig) return klick(sch, 'schluss');
    return 'uebersicht';
  }
  const z = [...s.querySelectorAll('.kp-z:not(.weg)')].sort((a, b) => a.dataset.z - b.dataset.z)[0]; if (z) return klick(z, 'zahl');
  const r = s.querySelector('.kp-reaktion.gruen'); if (r) return klick(r, 'reaktion');
  if (s.querySelector('.kp-reaktion')) return 'warten';
  const go = s.querySelector('.kp-go.gruen:not(.ok)'); if (go) return klick(go, 'go');
  if (s.querySelector('.kp-gofeld')) return 'warten';
  const u = s.querySelector('.kp-uwahl:not([hidden]) .kp-u:not(:disabled)'); if (u) return klick(u, 'urteil');
  if (s.querySelector('.kp-uwahl')) return 'warten';
  const tz = s.querySelector('.kp-tz:not(:disabled)'); if (tz) return klick(tz, 'teilen');
  const zn = s.querySelector('.kp-zehn [data-n="7"]'); if (zn) return klick(zn, 'skala');
  if (s.querySelector('.kp-feed, .kp-ruhe')) return 'warten';
  const zl = s.querySelector('.kp-zaehler:not(:disabled)'); if (zl && !s.querySelector('.kp-eingabe:not([hidden])')) return klick(zl, 'zaehler');
  const chk = [...s.querySelectorAll('.kp-check > div')].find((d) => !d.querySelector('button.an')); if (chk) return klick(chk.querySelector('button'), 'check');
  const gross = s.querySelector('.kp-mol-rahmen.gross'); if (gross && !gross.querySelector('.kp-atom.stern')) { const a = gross.querySelector('.kp-atom'); if (a) { a.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'stern'; } }
  const wt = s.querySelector('[data-w="weiter"]');
  if (s.querySelector('.kp-gruppe') && wt && wt.disabled) { const c = s.querySelector('.kp-gruppe .kr-chip:not(.an)'); if (c) return klick(c, 'atom'); }
  if (s.querySelector('.kp-wahl') && wt && wt.disabled) { const c = s.querySelector('.kp-wahl .kr-chip:not(.an)'); if (c) return klick(c, 'wahl'); }
  const kn = s.querySelector('.kp-knopf:not([data-f]), .kp-knopf[data-f=""]'); if (kn) return klick(kn, 'ampel');
  const ding = s.querySelector('.kr-stapel[data-start] .kr-ding'); if (ding) { ding.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); ding.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); const e = s.querySelector('.kr-eimer'); e.click(); return 'sortieren'; }
  const seite = s.querySelector('.kp-seite:not(.an)'); if (seite && !s.querySelector('.kp-seite.an')) return klick(seite, 'paar');
  const mf = s.querySelector('.kp-mf:not(:disabled)'); if (mf) return klick(mf, 'quiz');
  const ab = s.querySelector('.kp-ab .kr-wahl:not(:disabled)'); if (ab && !s.querySelector('.kp-ab .kr-wahl.gewaehlt')) return klick(ab, 'ab');
  const ord = s.querySelector('.kp-reihe'); if (ord) { const n = ord.children.length; const b = s.querySelector('.kp-opt [data-s="' + n + '"]:not(:disabled)'); if (b) return klick(b, 'ordnen'); }
  const opt = s.querySelector('.kp-opt .kr-wahl:not(:disabled):not(.kp-ok)'); if (opt && !s.querySelector('.kp-opt .kp-ok, .kp-opt .kp-falsch')) return klick(opt, 'fall');
  const st = s.querySelector('[data-g="stimmt"] [data-w], .kp-nach [data-w]'); if (st && !st.disabled) return klick(st, 'chip');
  for (const w of ['pruefen', 'los', 'wurf', 'stopp', 'weiter']) { const b = s.querySelector('[data-w="' + w + '"]'); if (frei(b)) return klick(b, w); }
  const pm = s.querySelector('.kp-eingabe:not([hidden]) [data-w="weiter"]'); if (pm) return klick(pm, 'puls');
  return 'warten';
};

async function durchspielen(S, id, bilder = '') {
  const { L, page } = S;
  await L((i) => { window.__kpFertig = false; window.__erg = null; FK.M.starten(i).then((e) => { window.__erg = e; }, (e) => { window.__erg = 'FEHLER ' + e.message; }); }, id);
  await page.waitForFunction(() => document.querySelector('.fk-kursebene:not([hidden]) .kr .kr-buehne .kr-seite') || window.__erg, null, { timeout: 30000 });
  const gesehen = new Set(); let n = 0, bild = 0, aufgaben = 0;
  for (let i = 0; i < 3000; i++) {
    if (bilder) {
      const kick = await L(() => ((document.querySelector('.kr-buehne .kr-kicker') || {}).textContent || '') + '|' + ((document.querySelector('.kr-buehne h2') || {}).textContent || ''));
      if (!gesehen.has(kick) && bild < 14) { gesehen.add(kick); await page.screenshot({ path: join(SHOTS, 'funken-kurs-' + bilder + '-' + String(++bild).padStart(2, '0') + '.png') }); }
    }
    if (await L(() => !!window.__erg)) break;
    const s = await L(SCHRITT); n++;
    if (s === 'teil') aufgaben++;
    if (s === 'blatt') await L(() => { window.__kpFertig = true; });
    if (s === 'uebersicht' || s === 'leer') { await L(() => { const z = document.querySelector('.kr-kopf [data-k="zu"]'); if (z) z.click(); }); await page.waitForTimeout(100); await L(() => { const b = document.querySelector('.kr-ueber [data-f="1"]'); if (b) b.click(); }); }
    await page.waitForTimeout(s === 'warten' ? 100 : 40);
  }
  await page.waitForFunction(() => window.__erg, null, { timeout: 15000 }).catch(() => {});
  return { erg: await L(() => window.__erg), schritte: n };
}

// ---------- 1. iPad quer: Paket nachladen, Mobbing ganz durch ----------
{
  console.log('\niPad quer (1180 × 820)');
  const S = await seite({ width: 1180, height: 820 });
  const { L, page } = S;
  check('Paket noch nicht geladen', await L(() => !window.FUNKEN_KURSPAKET && !document.querySelector('script[src="funken-kurse.js"]')));
  check('Mobbing: 0 % am Anfang', await L(() => FK.M.fortschritt('mobbing') === 0 && !FK.M.istFertig('mobbing')));
  check('Kapitel-Liste ohne Paket', await L(() => FK.M.kapitel('mobbing').map((k) => k.titel).join(' | ')) === 'Was ist Mobbing? | Wenn es mich trifft');
  const r1 = await durchspielen(S, 'mobbing', process.env.BILDER ? 'ipad-mob1' : '');
  check('Mobbing Kapitel 1 durch → „teil“ (' + r1.schritte + ' Schritte)', r1.erg === 'teil', r1);
  check('Paket jetzt geladen', await L(() => !!window.FUNKEN_KURSPAKET));
  check('Fenster wieder zu', await L(() => { const e = document.querySelector('.fk-kursebene'); return !!e && e.hidden; }));
  const f1 = await L(() => FK.M.fortschritt('mobbing'));
  check('Fortschritt Mobbing 50 %', Math.abs(f1 - 0.5) < 0.01, f1);
  check('Thema noch nicht gelernt', await L(() => !FK.M.istFertig('mobbing')));
  const r2 = await durchspielen(S, 'mobbing');
  check('Mobbing Kapitel 2 durch → „fertig“ (' + r2.schritte + ' Schritte)', r2.erg === 'fertig', r2);
  check('Thema Mobbing gelernt, 100 %', await L(() => FK.M.istFertig('mobbing') && FK.M.fortschritt('mobbing') === 1));
  for (const id of ['zivilcourage', 'mut']) {
    const v = await L((i) => FK.M.fortschritt(i), id);
    const r = await durchspielen(S, id);
    check(id + ': Kapitel durch → ' + r.erg + ' (' + r.schritte + ' Schritte)', id === 'mut' ? r.erg === 'teil' : r.erg === 'fertig', { r, v });
  }
  const d = await L(() => JSON.parse(localStorage.getItem('funken.kurse.v1')));
  check('Speicher funken.kurse.v1 mit Ständen und Bewertung', d && d.merke.km.spiele['FK-MOB1'] && d.merke.km.spiele['FK-MOB1'].profil && d.fk['FK-MOB2'].f && d.log['FK-MOB1'], d && Object.keys(d));
  check('beimAuf/beimZu gemeldet', await L(() => FK.auf.length === 4 && FK.zu.length === 4 && FK.zu[1][1] === 'fertig'), await L(() => [FK.auf, FK.zu]));
  // Tasten erreichen das Spiel nicht, solange das Fenster offen ist
  await L(() => { window.__erg = null; FK.M.starten('gefuehle').then((e) => { window.__erg = e; }); });
  await page.waitForSelector('.fk-kursebene:not([hidden]) .kr-buehne .kr-seite');
  check('Gefühle öffnet „Was fühle ich?“', await L(() => /Was fühle ich/.test(document.querySelector('.kr-titel b').textContent)));
  const vorher = await L(() => window.__tasten);
  await page.focus('.kr-buehne button');
  await page.keyboard.press('KeyW'); await page.keyboard.press('Space');
  check('Tasten im Kurs-Fenster bleiben dort', (await L(() => window.__tasten)) === vorher);
  check('offen() während des Kurses', await L(() => FK.M.offen()));
  if (process.env.BILDER) await page.screenshot({ path: join(SHOTS, 'funken-kurs-ipad-gefuehle.png') });
  await L(() => document.querySelector('.kr-kopf [data-k="zu"]').click());
  await page.waitForSelector('.kr-ueber [data-f="1"]'); await L(() => document.querySelector('.kr-ueber [data-f="1"]').click());
  await page.waitForFunction(() => window.__erg);
  check('✕ → Pausieren → „pause“', (await L(() => window.__erg)) === 'pause', await L(() => window.__erg));
  // Prüfungs-Training Mathe Modul 1
  await L(() => { window.__erg = null; FK.M.starten('mathe1').then((e) => { window.__erg = e; }); });
  await page.waitForSelector('.fk-kursebene:not([hidden]) .kr');
  await page.waitForTimeout(300);
  check('Erklärung beim ersten Mal („Dein Weg zum Test“)', await L(() => { const b = document.querySelector('.kr-ueber [data-e="ok"]'); if (b) b.click(); return !!b; }));
  await page.waitForSelector('.fk-kursebene:not([hidden]) .kr-buehne .kr-seite');
  await page.waitForTimeout(300);
  check('Mathe Modul 1 öffnet das Prüfungs-Training', await L(() => /Prüfungs-Training/.test(document.querySelector('.kr-titel small').textContent)), await L(() => document.querySelector('.kr-titel').textContent));
  if (process.env.BILDER) await page.screenshot({ path: join(SHOTS, 'funken-kurs-ipad-mathe1.png') });
  await L(() => document.querySelector('.kr-kopf [data-k="zu"]').click());
  await page.waitForSelector('.kr-ueber [data-f="1"]'); await L(() => document.querySelector('.kr-ueber [data-f="1"]').click());
  await page.waitForFunction(() => window.__erg);
  check('Mathe Modul 1: noch nicht geschafft', await L(() => !FK.M.istFertig('mathe1') && FK.M.kapitel('mathe1')[0].etn > 3), await L(() => FK.M.kapitel('mathe1')));
  check('keine Fehler in der Konsole (iPad)', !S.fehler.length, S.fehler.slice(0, 5));
  await S.ctx.close();
}

// ---------- 2. Handy quer + Stand aus Annexe Junglinster ----------
{
  console.log('\nHandy quer (844 × 390) + Annexe-Stand');
  const S = await seite({ width: 844, height: 390 });
  const { L, page } = S;
  await L(() => { localStorage.setItem('lycee.stand', JSON.stringify({ name: 'Test', merke: { km: { spiele: { 'KP02-1': { profil: true, teile: { gesichter: {}, familien: {} } }, 'KP02-2': { teile: { a: {} } } } } } })); });
  await page.reload(); await page.waitForFunction(() => window.FK); await L(() => { window.__kursSchnell = true; });
  await L(() => FK.M.laden());
  check('Annexe: KP02-1 zählt als geschafft', await L(() => FK.M.kapitel('gefuehle')[0].f && FK.M.kapitel('gefuehle')[0].annexe), await L(() => FK.M.kapitel('gefuehle')));
  check('Annexe-Stand wird nur gelesen', await L(() => JSON.parse(localStorage.getItem('lycee.stand')).merke.km.spiele['KP02-1'].profil === true && !('fk' in JSON.parse(localStorage.getItem('lycee.stand')))));
  check('Gefühle startet beim offenen Kapitel 2', await L(() => FK.M.naechsterKurs('gefuehle') === 'KP02-2'));
  const r = await durchspielen(S, 'gefuehle', process.env.BILDER ? 'handy-kp02-2' : '');
  check('Gefühle: Kapitel 2 durch → „fertig“ (' + r.schritte + ' Schritte)', r.erg === 'fertig', r);
  check('Thema Gefühle gelernt', await L(() => FK.M.istFertig('gefuehle')));
  const breit = await L(() => document.documentElement.scrollWidth <= innerWidth + 1);
  check('kein seitliches Scrollen auf dem Handy', breit);
  check('keine Fehler in der Konsole (Handy)', !S.fehler.length, S.fehler.slice(0, 5));
  await S.ctx.close();
}

// ---------- 3. Im Spiel (dist/funken.html): Lehrerin → Kapitel → Lohn → Lernbuch ----------
{
  console.log('\nIm Spiel (dist/funken.html, 1180 × 820)');
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage(); page.setDefaultTimeout(60000);
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const L = (f, a) => page.evaluate(f, a);
  await page.goto('file://' + join(HIER, '..', 'dist', 'funken.html') + '?test');
  await page.waitForFunction(() => window.FUNKEN && window.FUNKEN.S.held, null, { timeout: 60000 });
  await L(() => { window.__kursSchnell = true; FUNKEN.geheZu('unterricht1'); });
  check('Kurs-Maschine angemeldet', await L(() => !!FUNKEN.kurse && FUNKEN.kurse.kapitel('gefuehle').length === 2));
  check('erste Klasse braucht Gefühle und 2 Etappen', await L(() => { const r = FUNKEN.spiel.anfPruefen({ level: 1, themen: ['gefuehle'], etappen: 2 }); return !r.ok && r.fehlt.some((x) => /Gefühle/.test(x)) && r.fehlt.some((x) => /2 Etappen/.test(x)); }));
  await L(() => FUNKEN.S.aus('dialog', { rolle: 'lehrer', fach: 'themen', titel: 'Raum der Gefühle', name: 'Lehrerin Mara' }));
  const knopf = await L(() => { const b = [...document.querySelectorAll('.fr-lektion')].find((x) => /Gefühle erkennen/.test(x.textContent)); return b ? b.textContent : ''; });
  check('Lehrerin bietet „Gefühle erkennen · Was fühle ich?“ an', /Was fühle ich/.test(knopf), knopf);
  const vorher = await L(() => ({ st: FUNKEN.S.held.steine, ep: FUNKEN.S.held.ep, lv: FUNKEN.S.held.level }));
  await L(() => [...document.querySelectorAll('.fr-lektion')].find((x) => /Gefühle erkennen/.test(x.textContent)).click());
  await page.waitForSelector('.fk-kursebene:not([hidden]) .kr-buehne .kr-seite', { timeout: 60000 });
  check('Kurs-Fenster im Spiel offen, Spiel steht', await L(() => FUNKEN.S.kursOffen === true && /Was fühle ich/.test(document.querySelector('.kr-titel b').textContent)));
  if (process.env.BILDER) await page.screenshot({ path: join(SHOTS, 'funken-kurs-imspiel-start.png') });
  let n = 0;
  for (let i = 0; i < 3000 && (await L(() => { const e = document.querySelector('.fk-kursebene'); return !!e && !e.hidden; })); i++) {
    const s = await L(SCHRITT); n++;
    if (s === 'blatt') await L(() => { window.__kpFertig = true; });
    if (s === 'uebersicht' || s === 'leer') break;
    await page.waitForTimeout(s === 'warten' ? 100 : 40);
  }
  await page.waitForFunction(() => !FUNKEN.S.kursOffen, null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(300);
  const nach = await L(() => ({ st: FUNKEN.S.held.steine, ep: FUNKEN.S.held.ep, lv: FUNKEN.S.held.level, m: [...document.querySelectorAll('.fr-meldung, .fr-meldungen *')].map((x) => x.textContent).join(' | ') }));
  check('Kapitel ganz gespielt (' + n + ' Schritte), Fenster zu', await L(() => !FUNKEN.S.kursOffen && FUNKEN.kurse.kapitel('gefuehle')[0].f));
  check('Kapitel-Lohn: Funkensteine und EP', nach.st === vorher.st + 1 && (nach.ep > vorher.ep || nach.lv > vorher.lv), { vorher, nach });
  check('Thema noch nicht gelernt (1 von 2 Kapiteln)', await L(() => FUNKEN.spiel.lernStand('gefuehle') === 'offen'));
  await L(() => { FUNKEN.ui.schliesse(); FUNKEN.ui.oeffne('lernbuch'); });
  const lb = await L(() => { const b = document.querySelector('.fr-lk[data-id="gefuehle"]'); return b ? b.textContent : ''; });
  check('Lernbuch zeigt „1/2 Kapitel“ und das nächste Kapitel', /1\/2 Kapitel/.test(lb) && /Wo spüre ich es/.test(lb), lb);
  if (process.env.BILDER) await page.screenshot({ path: join(SHOTS, 'funken-kurs-imspiel-lernbuch.png') });
  check('keine Fehler in der Konsole (Spiel)', !fehler.length, fehler.slice(0, 5));
  await ctx.close();
}

await browser.close();
console.log('\n' + ok + ' ok, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
